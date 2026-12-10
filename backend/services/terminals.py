"""Terminals that run inside the app: a provider works in a pseudo-terminal (PTY) that the backend
owns, and the screen shows what it prints, as a terminal does, and sends back what is typed.

The output is kept (the last part of it) so that a screen that opens later, or opens again, sees
what happened. macOS and Linux only: Windows has no PTY in the standard library.
"""

import asyncio
import contextlib
import os
import signal
import subprocess
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass, field

if os.name != "nt":
    import fcntl
    import pty
    import struct
    import termios

KEEP_BYTES = 512 * 1024
START_ROWS, START_COLS = 30, 110
# What the provider must not see: it is the key of this app, not of the provider.
PRIVATE_VARIABLES = ("VIBEFLOW_TOKEN",)


@dataclass
class Event:
    """What a screen is told: bytes of output, or the end of the terminal (with its exit code)."""

    data: bytes = b""
    exit_code: int | None = None


@dataclass
class Subscriber:
    loop: asyncio.AbstractEventLoop
    queue: asyncio.Queue[Event]


@dataclass
class Session:
    process: subprocess.Popen
    master: int
    # Called, with the session and the exit code, when the provider ends.
    on_exit: Callable[["Session", int], None]
    # The end that the app wanted (the plan is ready), so that it is not taken for a failure.
    finished_well: bool = False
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
        while True:
            try:
                data = os.read(self.master, 65536)
            except OSError:
                break
            if not data:
                break
            with self._lock:
                self._buffer += data
                del self._buffer[:-KEEP_BYTES]
                self._publish(Event(data=data))
        code = self.process.wait()
        with contextlib.suppress(OSError):
            os.close(self.master)
        with self._lock:
            self.exit_code = code
            self.finished.set()
            self._publish(Event(exit_code=code))
        self.on_exit(self, code)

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
        if self.finished.is_set():
            return
        with contextlib.suppress(OSError):
            os.write(self.master, data)

    def resize(self, rows: int, cols: int) -> None:
        if self.finished.is_set():
            return
        size = struct.pack("HHHH", max(rows, 1), max(cols, 1), 0, 0)
        with contextlib.suppress(OSError):
            fcntl.ioctl(self.master, termios.TIOCSWINSZ, size)

    def stop(self) -> None:
        """End the provider and everything that it started: ask politely, and then not so."""
        if self.finished.is_set():
            return
        # The shell of the terminal is interactive, so it puts the provider in a group of its own
        # and a signal to the group of the shell would not reach it. The tree is taken first:
        # once the shell is gone, what it started is not its child anymore.
        pids = _process_tree(self.process.pid)
        _send_signal(pids, signal.SIGTERM)
        threading.Thread(target=self._kill_later, args=(pids,), daemon=True).start()

    def _kill_later(self, pids: list[int]) -> None:
        # It waits for the terminal to end, but the provider may be left, so it is not enough.
        time.sleep(3)
        _send_signal(pids, signal.SIGKILL)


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
    master, slave = pty.openpty()
    try:
        fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", START_ROWS, START_COLS, 0, 0))
        env = {k: v for k, v in os.environ.items() if k not in PRIVATE_VARIABLES}
        env.update(TERM="xterm-256color", COLORTERM="truecolor")
        # A session of its own: the terminal that this process has is the one of the PTY.
        process = subprocess.Popen(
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
        os.close(master)
        raise
    finally:
        os.close(slave)
    session = Session(process=process, master=master, on_exit=on_exit)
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
