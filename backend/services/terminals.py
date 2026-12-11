"""Terminals that run inside the app: a provider works in a pseudo-terminal (PTY) that the backend
owns, and the screen shows what it prints, as a terminal does, and sends back what is typed.

The output is kept (the last part of it) so that a screen that opens later, or opens again, sees
what happened. The PTY is the one of the system on macOS and Linux, and a ConPTY (with pywinpty)
on Windows.
"""

import asyncio
import contextlib
import errno
import functools
import os
import re
import signal
import subprocess
import sys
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
# The size (rows, columns) of the screens: the last one that was used, so that what a new terminal
# prints before it is shown already fits.
_last_size = (30, 110)
# What the provider must not see: it is the key of this app, not of the provider.
PRIVATE_VARIABLES = ("VIBEFLOW_TOKEN",)
# A provider that works prints all the time (Claude Code redraws its progress several times a
# second). This long without a word means that it waits for the user.
ATTENTION_QUIET_SECONDS = 6
# How long the terminal is one column narrower, to make the provider draw its screen again.
REPAINT_SECONDS = 0.15
# What Codex prints to notify (the "9;4" ones are of a progress bar, which is not a notification).
NOTIFICATION = re.compile(rb"\x1b\]9;(?!4;)")


def _answers(data: bytes, keys: bytes = b"123456789") -> bool:
    """Whether what was typed can answer a question: Enter, Esc, the key of a choice, or the keys
    that accept at once (Shift+Tab). Moving through the choices does not."""
    if data in (b"\x1b", b"\x1b[Z"):
        return True
    return not data.startswith(b"\x1b") and (b"\r" in data or (len(data) == 1 and data in keys))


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
            fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", *_last_size, 0, 0))
            # A session of its own, with the PTY as its terminal. Without "preexec_fn" it would
            # have no terminal at all, and would never be told that the size changed: it would go
            # on drawing for the first size, unreadable on a screen of another one.
            self._process = subprocess.Popen(
                argv,
                stdin=slave,
                stdout=slave,
                stderr=slave,
                cwd=cwd,
                env=env,
                start_new_session=True,
                # In the new process, the PTY (its input) becomes its terminal. It is a single call
                # into C, which is safe to do in a process with threads, and there is no other way.
                preexec_fn=functools.partial(fcntl.ioctl, 0, termios.TIOCSCTTY, 0),  # noqa: PLW1509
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

    def stop(self, hang_up: bool = False) -> None:
        # The shell of the terminal is interactive, so it puts the provider in a group of its own
        # and a signal to the group of the shell would not reach it. The tree is taken first:
        # once the shell is gone, what it started is not its child anymore.
        pids = _process_tree(self._process.pid)
        # "hang_up" is what closing the window of a terminal does, which an interactive shell
        # obeys, unlike SIGTERM.
        _send_signal(pids, signal.SIGHUP if hang_up else signal.SIGTERM)
        threading.Thread(target=self._kill_later, args=(pids,), daemon=True).start()

    def _kill_later(self, pids: list[int]) -> None:
        # It waits for the terminal to end, but the provider may be left, so it is not enough.
        time.sleep(3)
        _send_signal(pids, signal.SIGKILL)


class _WindowsPty:
    """The ConPTY of Windows, and the program that runs in it. Its API speaks text."""

    def __init__(self, argv: list[str], cwd: str, env: dict[str, str]) -> None:
        try:
            self._process = PtyProcess.spawn(argv, cwd=cwd, env=env, dimensions=_last_size)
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

    def stop(self, hang_up: bool = False) -> None:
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
    # The provider says that it needs the user by printing a notification (Codex does).
    notifies: bool = False
    notified: bool = False
    # A shell that the user opened. Its size does not say how wide the next provider should start.
    is_shell: bool = False
    rows: int = field(default_factory=lambda: _last_size[0])
    cols: int = field(default_factory=lambda: _last_size[1])
    # When it printed the last time. None while it printed nothing.
    printed_at: float | None = None
    exit_code: int | None = None
    finished: threading.Event = field(default_factory=threading.Event)
    # The output that is kept, in parts: each with the size that the terminal had when it was
    # printed, which is needed to draw it again as it was.
    _parts: list[tuple[int, int, bytearray]] = field(default_factory=list)
    _tail: bytes = b""
    _subscribers: list[Subscriber] = field(default_factory=list)
    _lock: threading.Lock = field(default_factory=threading.Lock)

    def _publish(self, event: Event) -> None:
        for subscriber in list(self._subscribers):
            with contextlib.suppress(RuntimeError):  # The loop of that screen is already closed.
                subscriber.loop.call_soon_threadsafe(subscriber.queue.put_nowait, event)

    def _read_loop(self) -> None:
        while data := self.terminal.read():
            self.printed_at = time.monotonic()
            if self.notifies and NOTIFICATION.search(self._tail + data):
                self.notified = True
            # A notification can be cut between two reads.
            self._tail = data[-3:]
            with self._lock:
                self._keep(data)
                self._publish(Event(data=data))
        code = self.terminal.wait()
        with self._lock:
            self.exit_code = code
            self.finished.set()
            self._publish(Event(exit_code=code))
        self.on_exit(self, code)

    def _keep(self, data: bytes) -> None:
        if not self._parts or self._parts[-1][:2] != (self.rows, self.cols):
            self._parts.append((self.rows, self.cols, bytearray()))
        self._parts[-1][2].extend(data)
        excess = sum(len(part[2]) for part in self._parts) - KEEP_BYTES
        while excess > 0:
            first = self._parts[0][2]
            # Cut after a line, so that no code or character is left in half.
            line_end = first.find(b"\n", excess)
            cut = len(first) if line_end < 0 else line_end + 1
            excess -= cut
            del first[:cut]
            if not first:
                del self._parts[0]

    @property
    def output(self) -> bytes:
        """What was printed, as far as it is kept."""
        with self._lock:
            return b"".join(bytes(part[2]) for part in self._parts)

    @property
    def waiting(self) -> bool:
        """Whether the provider waits for the user: it said that it asks something, or it stopped
        printing."""
        if self.finished.is_set() or self.work_done:
            return False
        if self.notified or (self.asking is not None and self.asking.is_file()):
            return True
        return (
            self.printed_at is not None
            and time.monotonic() - self.printed_at >= ATTENTION_QUIET_SECONDS
        )

    def subscribe(
        self, loop: asyncio.AbstractEventLoop
    ) -> tuple[Subscriber, list[tuple[int, int, bytes]]]:
        """Start to receive the output. Returns what was printed so far, to show first, each part
        with its size (rows, columns), and ends with the exit event if the terminal already ended
        (the queue holds it)."""
        subscriber = Subscriber(loop, asyncio.Queue())
        with self._lock:
            self._subscribers.append(subscriber)
            if self.exit_code is not None:
                subscriber.queue.put_nowait(Event(exit_code=self.exit_code))
            return subscriber, [(rows, cols, bytes(data)) for rows, cols, data in self._parts]

    def unsubscribe(self, subscriber: Subscriber) -> None:
        with self._lock, contextlib.suppress(ValueError):
            self._subscribers.remove(subscriber)

    def write(self, data: bytes) -> None:
        if not self.finished.is_set():
            if self.asking is not None and _answers(data):
                with contextlib.suppress(OSError):
                    self.asking.unlink(missing_ok=True)
            # Codex also accepts "y", "a", "p" and "n" as the answer.
            if self.notified and _answers(data, b"123456789yapn"):
                self.notified = False
            self.terminal.write(data)

    def resize(self, rows: int, cols: int) -> None:
        global _last_size
        if not self.finished.is_set():
            self.rows, self.cols = max(rows, 1), max(cols, 1)
            if not self.is_shell:
                _last_size = (self.rows, self.cols)
            self.terminal.resize(self.rows, self.cols)

    def repaint(self) -> None:
        """Make the provider draw its whole screen again, which it does when its width changes. For
        a screen that has just started to show the terminal."""
        if self.finished.is_set() or self.cols < 2:
            return
        self.terminal.resize(self.rows, self.cols - 1)

        def restore() -> None:
            if not self.finished.is_set():
                self.terminal.resize(self.rows, self.cols)

        timer = threading.Timer(REPAINT_SECONDS, restore)
        timer.daemon = True
        timer.start()

    def stop(self) -> None:
        """End the program of the terminal and everything that it started."""
        if not self.finished.is_set():
            self.terminal.stop(hang_up=self.is_shell)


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


def start(
    key: str,
    argv: list[str],
    cwd: str,
    on_exit: Callable[[Session, int], None],
    is_shell: bool = False,
) -> Session:
    """Run "argv" in a new terminal, in "cwd", under "key". Raises OSError if it cannot."""
    env = {k: v for k, v in os.environ.items() if k not in PRIVATE_VARIABLES}
    env.update(TERM="xterm-256color", COLORTERM="truecolor")
    # An app opened from the Finder has no locale, and the shell would not show accents.
    if sys.platform == "darwin" and not any(env.get(k) for k in ("LANG", "LC_ALL", "LC_CTYPE")):
        env["LC_CTYPE"] = "UTF-8"
    terminal = (_WindowsPty if os.name == "nt" else _UnixPty)(argv, cwd, env)
    session = Session(terminal=terminal, on_exit=on_exit, is_shell=is_shell)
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
