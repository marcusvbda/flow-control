"""Check the terminal of the app on this system: a program runs in it through the shell, receives
the arguments as they are, answers what is typed, is told when the size changes, and can be stopped.

Run from the project root: python scripts/check_terminal.py
"""

import os
import re
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from backend.services import system, terminals

# It echoes its argument and what is typed, then ends with a code of its own.
CHILD = """import signal, sys, time
if sys.argv[1] == "resize" and hasattr(signal, "SIGWINCH"):
    signal.signal(signal.SIGWINCH, lambda *_: print("RESIZED", flush=True))
print("GOT[" + sys.argv[1] + "]", flush=True)
if sys.argv[1] == "sleep":
    time.sleep(120)
print("TYPED[" + input() + "]", flush=True)
if sys.argv[1] == "resize":
    import shutil
    print("SIZE[%d]" % shutil.get_terminal_size().columns, flush=True)
sys.exit(3)
"""
ARGUMENT = "a b's $HOME ; (c)"
# The ConPTY of Windows puts cursor and colour codes in the middle of the text.
ESCAPES = re.compile(rb"\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b\][^\x07]*\x07|\x1b[=>]")


def wait_for(session: terminals.Session, text: str, seconds: float = 60) -> None:
    deadline = time.monotonic() + seconds
    while text.encode() not in ESCAPES.sub(b"", session.output):
        if time.monotonic() > deadline:
            sys.exit(f"FAILED: {text!r} was not printed. Output: {session.output!r}")
        time.sleep(0.1)


def main() -> None:
    python = "python" if os.name == "nt" else "python3"
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        child = Path(folder) / "child.py"
        child.write_text(CHILD, encoding="utf-8")

        def start(argument: str) -> terminals.Session:
            command = system.interactive_shell_command(python, [str(child), argument])
            return terminals.start(argument, command, folder, lambda *_: None)

        session = start(ARGUMENT)
        wait_for(session, f"GOT[{ARGUMENT}]")
        session.resize(40, 100)
        session.write(b"hello\r")
        wait_for(session, "TYPED[hello]")
        if not terminals.wait_for_exit(session, 30):
            sys.exit("FAILED: the terminal did not end.")
        if session.exit_code != 3:
            sys.exit(f"FAILED: exit code {session.exit_code}, expected 3.")

        session = start("resize")
        wait_for(session, "GOT[resize]")
        session.resize(20, 72)
        if os.name != "nt":
            wait_for(session, "RESIZED", 10)
        session.write(b"go\r")
        wait_for(session, "SIZE[72]")

        session = start("sleep")
        wait_for(session, "GOT[sleep]")
        session.stop()
        if not terminals.wait_for_exit(session, 30):
            sys.exit("FAILED: the program was not stopped.")

    print("The terminal works.")


if __name__ == "__main__":
    main()
