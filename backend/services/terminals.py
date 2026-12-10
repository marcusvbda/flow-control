"""Terminals that run inside the app: a provider works in a pseudo-terminal (PTY) that the backend
owns, and the screen shows what it prints, as a terminal does, and sends back what is typed.

The output is kept (the last part of it) so that a screen that opens later, or opens again, sees
what happened. The PTY is the one of the system on macOS and Linux, and a ConPTY (with pywinpty)
on Windows.
"""

import asyncio
import contextlib
import errno
import os
import signal
import subprocess
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path

if os.name == "nt":
    from winpty import PtyProcess
else:
    import fcntl
    import pty
    import struct
    import termios

KEEP_BYTES = 512 * 1024
START_ROWS, START_COLS = 30, 110
# What the provider must not see: it is the key of this app, not of the provider.
PRIVATE_VARIABLES = ("VIBEFLOW_TOKEN",)
# A provider that works prints all the time (Claude Code redraws its progress several times a
# second). This long without a word means that it waits for the user.
ATTENTION_QUIET_SECONDS = 6


def _answers(data: bytes) -> bool:
    """Whether what was typed can answer a question: Enter, Esc, a number of a list, or the keys
    that accept at once (Shift+Tab). Moving through the choices does not."""
    if data in (b"\x1b", b"\x1b[Z"):
        return True
    return not data.startswith(b"\x1b") and (b"\r" in data or data in b"123456789")


@dataclass
class Event:
    """What a screen is told: bytes of output, or the end of the terminal (with its exit code)."""

    data: bytes = b""
    exit_code: int | None = None


@dataclass
class Subscriber:
    loop: asyncio.AbstractEventLoop
    queue: asyncio.Queue[Event]


class _UnixPty:
    """The PTY of macOS and Linux, and the program that runs in it."""

    def __init__(self, argv: list[str], cwd: str, env: dict[str, str]) -> None:
        self._master, slave = pty.openpty()
        try:
            fcntl.ioctl(
                slave, termios.TIOCSWINSZ, struct.pack("HHHH", START_ROWS, START_COLS, 0, 0)
            )
            # A session of its own: the terminal that this process has is the one of the PTY.
            self._process = subprocess.Popen(
                argv,
                stdin=slave,
                stdout=slave,
                stderr=slave,
                cwd=cwd,
                env=env,
                start_new_session=True,
                close_fds=True,
            )
        except OSError:
            os.close(self._master)
            raise
        finally:
            os.close(slave)

    def read(self) -> bytes:
        """What was printed, waiting for it. Empty when there is nothing more."""
        try:
            return os.read(self._master, 65536)
        except OSError:
            return b""

    def write(self, data: bytes) -> None:
        with contextlib.suppress(OSError):
            os.write(self._master, data)

    def resize(self, rows: int, cols: int) -> None:
        size = struct.pack("HHHH", rows, cols, 0, 0)
        with contextlib.suppress(OSError):
            fcntl.ioctl(self._master, termios.TIOCSWINSZ, size)

    def wait(self) -> int:
        """Wait for the program to end, close the terminal and give the exit code."""
        code = self._process.wait()
        with contextlib.suppress(OSError):
            os.close(self._master)
        return code

    def stop(self) -> None:
        # The shell of the terminal is interactive, so it puts the provider in a group of its own
        # and a signal to the group of the shell would not reach it. The tree is taken first:
        # once the shell is gone, what it started is not its child anymore.
        pids = _process_tree(self._process.pid)
        _send_signal(pids, signal.SIGTERM)
        threading.Thread(target=self._kill_later, args=(pids,), daemon=True).start()

    def _kill_later(self, pids: list[int]) -> None:
        # It waits for the terminal to end, but the provider may be left, so it is not enough.
        time.sleep(3)
        _send_signal(pids, signal.SIGKILL)


class _WindowsPty:
    """The ConPTY of Windows, and the program that runs in it. Its API speaks text."""

    def __init__(self, argv: list[str], cwd: str, env: dict[str, str]) -> None:
        try:
            self._process = PtyProcess.spawn(
                argv, cwd=cwd, env=env, dimensions=(START_ROWS, START_COLS)
            )
        except Exception as error:  # pywinpty has errors of its own.
            raise OSError(errno.EIO, str(error)) from error

    def read(self) -> bytes:
        while True:
            try:
                text = self._process.read(65536)
            except (EOFError, OSError):
                return b""
            if text:
                return text.encode("utf-8", "replace")
            # Nothing yet, which is not the end while the program is alive.
            if not self._process.isalive():
                return b""
            time.sleep(0.01)

    def write(self, data: bytes) -> None:
        with contextlib.suppress(EOFError, OSError):
            self._process.write(data.decode("utf-8", "replace"))

    def resize(self, rows: int, cols: int) -> None:
        with contextlib.suppress(Exception):  # It may have just ended.
            self._process.setwinsize(rows, cols)

    def wait(self) -> int:
        code = self._process.wait()
        with contextlib.suppress(Exception):
            self._process.close(force=True)
        return 1 if code is None else code

    def stop(self) -> None:
        # "/T": with everything that it started. "/F": a console program has no gentler way.
        subprocess.run(
            ["taskkill", "/T", "/F", "/PID", str(self._process.pid)],
            stdin=subprocess.DEVNULL,
            capture_output=True,
            check=False,
        )


@dataclass
class Session:
    terminal: "_UnixPty | _WindowsPty"
    # Called, with the session and the exit code, when the provider ends.
    on_exit: Callable[["Session", int], None]
    # The end that the app wanted (the plan is ready), so that it is not taken for a failure.
    finished_well: bool = False
    # The work is done and the app is about to end the terminal: it does not wait for the user.
    work_done: bool = False
    # A file that the provider makes when it asks something (see runs.py). It can go on drawing
    # the screen while it waits, so silence alone does not tell.
    asking: Path | None = None
    # When it printed the last time. None while it printed nothing.
    printed_at: float | None = None
    exit_code: int | None = None
    finished: threading.Event = field(default_factory=threading.Event)
    _buffer: bytearray = field(default_factory=bytearray)
    _subscribers: list[Subscriber] = field(default_factory=list)
    _lock: threading.Lock = field(default_factory=threading.Lock)

    def _publish(self, event: Event) -> None:
        for subscriber in list(self._subscribers):
            with contextlib.suppress(RuntimeError):  # The loop of that screen is already closed.
                subscriber.loop.call_soon_threadsafe(subscriber.queue.put_nowait, event)

    def _read_loop(self) -> None:
        while data := self.terminal.read():
            self.printed_at = time.monotonic()
            with self._lock:
                self._buffer += data
                del self._buffer[:-KEEP_BYTES]
                self._publish(Event(data=data))
        code = self.terminal.wait()
        with self._lock:
            self.exit_code = code
            self.finished.set()
            self._publish(Event(exit_code=code))
        self.on_exit(self, code)

    @property
    def waiting(self) -> bool:
        """Whether the provider waits for the user: it said that it asks something, or it stopped
        printing."""
        if self.finished.is_set() or self.work_done:
            return False
        if self.asking is not None and self.asking.is_file():
            return True
        return (
            self.printed_at is not None
            and time.monotonic() - self.printed_at >= ATTENTION_QUIET_SECONDS
        )

    def subscribe(self, loop: asyncio.AbstractEventLoop) -> tuple[Subscriber, bytes]:
        """Start to receive the output. Returns what was printed so far, to show first, and ends
        with the exit event if the terminal already ended (the queue holds it)."""
        subscriber = Subscriber(loop, asyncio.Queue())
        with self._lock:
            self._subscribers.append(subscriber)
            if self.exit_code is not None:
                subscriber.queue.put_nowait(Event(exit_code=self.exit_code))
            return subscriber, bytes(self._buffer)

    def unsubscribe(self, subscriber: Subscriber) -> None:
        with self._lock, contextlib.suppress(ValueError):
            self._subscribers.remove(subscriber)

    def write(self, data: bytes) -> None:
        if not self.finished.is_set():
            if self.asking is not None and _answers(data):
                with contextlib.suppress(OSError):
                    self.asking.unlink(missing_ok=True)
            self.terminal.write(data)

    def resize(self, rows: int, cols: int) -> None:
        if not self.finished.is_set():
            self.terminal.resize(max(rows, 1), max(cols, 1))

    def stop(self) -> None:
        """End the provider and everything that it started."""
        if not self.finished.is_set():
            self.terminal.stop()


def _process_tree(root: int) -> list[int]:
    """The process and the ones that it started, the children before their parents."""
    try:
        listing = subprocess.run(
            ["ps", "-A", "-o", "pid=,ppid="],
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            timeout=5,
            check=False,
        ).stdout
    except (OSError, subprocess.TimeoutExpired):
        return [root]
    children: dict[int, list[int]] = {}
    for line in listing.splitlines():
        parts = line.split()
        if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
            children.setdefault(int(parts[1]), []).append(int(parts[0]))
    found, pending = [], [root]
    while pending:
        pid = pending.pop()
        found.append(pid)
        pending += children.get(pid, [])
    return found[::-1]


def _send_signal(pids: list[int], number: int) -> None:
    for pid in pids:
        with contextlib.suppress(OSError):  # It already ended.
            os.kill(pid, number)


# The terminal of each run, by its key (the folder of the flow and the run).
_sessions: dict[str, Session] = {}
_registry_lock = threading.Lock()


def get(key: str) -> Session | None:
    with _registry_lock:
        return _sessions.get(key)


def discard(key: str, session: Session) -> None:
    with _registry_lock:
        if _sessions.get(key) is session:
            del _sessions[key]


def start(key: str, argv: list[str], cwd: str, on_exit: Callable[[Session, int], None]) -> Session:
    """Run "argv" in a new terminal, in "cwd", under "key". Raises OSError if it cannot."""
    env = {k: v for k, v in os.environ.items() if k not in PRIVATE_VARIABLES}
    env.update(TERM="xterm-256color", COLORTERM="truecolor")
    terminal = (_WindowsPty if os.name == "nt" else _UnixPty)(argv, cwd, env)
    session = Session(terminal=terminal, on_exit=on_exit)
    with _registry_lock:
        _sessions[key] = session
    threading.Thread(target=session._read_loop, daemon=True).start()
    return session


def wait_for_exit(session: Session, seconds: float) -> bool:
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        if session.finished.wait(0.2):
            return True
    return False
