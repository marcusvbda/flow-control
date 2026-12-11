"""What the desktop app tells the user while its window is not in front: a provider waits for an
answer, or a run ended.

Only the desktop app listens (see server.py). In the browser nobody does, and nothing is told.
"""

from collections.abc import Callable

_send: Callable[[dict], None] | None = None


def listen(send: Callable[[dict], None]) -> None:
    global _send
    _send = send


def publish(title: str, body: str, urgent: bool = False) -> None:
    """ "urgent" is what stops the work until the user does something."""
    if _send:
        _send({"title": title, "body": body, "urgent": urgent})
