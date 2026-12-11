"""A terminal of the app (of a run of a flow or of an action, or one that the user opened), over a WebSocket: the screen
receives what the program prints and sends what the user types.

Messages from the server: binary frames with the output, and text frames:
{"type": "size", "cols": N, "rows": N} before output that was printed at that size (only while what
was printed before the screen connected is sent), {"type": "ready"} after all of it, and
{"type": "exit", "code": N} when the provider ends. Messages from the screen: text frames with
{"type": "input", "data": "..."}, {"type": "resize", "cols": N, "rows": N} or {"type": "redraw"}.
"""

import asyncio
import contextlib
import json
import secrets

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from ..services import auth, runs, shells, terminals
from ..services.flows import FlowNotFound
from ..services.projects import ProjectNotFound
from ..services.settings import InvalidSettings

router = APIRouter(tags=["terminal"])

# WebSocket close codes (4000 and up are for the application).
UNAUTHORIZED = 4401
NOT_FOUND = 4404


def _allowed(token: str) -> bool:
    # The browser cannot send a header on a WebSocket, so the token comes in the address.
    return bool(auth.TOKEN) and secrets.compare_digest(token.encode(), auth.TOKEN.encode())


@router.websocket("/api/projects/{project_id}/flows/{flow_id}/runs/{run_id}/terminal")
async def run_terminal(
    websocket: WebSocket, project_id: str, flow_id: str, run_id: str, token: str = ""
) -> None:
    if not _allowed(token):
        await websocket.close(code=UNAUTHORIZED)
        return
    try:
        session = runs.session_for(project_id, flow_id, run_id)
    except (ProjectNotFound, FlowNotFound):
        session = None
    await _serve(websocket, session)


@router.websocket("/api/projects/{project_id}/runs/{run_id}/terminal")
async def action_terminal(
    websocket: WebSocket, project_id: str, run_id: str, token: str = ""
) -> None:
    if not _allowed(token):
        await websocket.close(code=UNAUTHORIZED)
        return
    try:
        session = runs.action_session_for(project_id, run_id)
    except (ProjectNotFound, InvalidSettings):
        session = None
    await _serve(websocket, session)


@router.websocket("/api/shells/{shell_id}/terminal")
async def shell_terminal(websocket: WebSocket, shell_id: str, token: str = "") -> None:
    if not _allowed(token):
        await websocket.close(code=UNAUTHORIZED)
        return
    await _serve(websocket, shells.session_for(shell_id))


async def _serve(websocket: WebSocket, session: terminals.Session | None) -> None:
    if session is None:
        await websocket.close(code=NOT_FOUND)
        return

    await websocket.accept()
    subscriber, replay = session.subscribe(asyncio.get_running_loop())
    try:
        for rows, cols, data in replay:
            await websocket.send_text(json.dumps({"type": "size", "cols": cols, "rows": rows}))
            await websocket.send_bytes(data)
        await websocket.send_text(json.dumps({"type": "ready"}))
        sender = asyncio.create_task(_send(websocket, subscriber))
        receiver = asyncio.create_task(_receive(websocket, session))
        await asyncio.wait({sender, receiver}, return_when=asyncio.FIRST_COMPLETED)
        for task in (sender, receiver):
            task.cancel()
    finally:
        session.unsubscribe(subscriber)
        # The screen may be gone already (it closed first), which is normal.
        with contextlib.suppress(Exception):
            await websocket.close()


async def _send(websocket: WebSocket, subscriber: terminals.Subscriber) -> None:
    while True:
        event = await subscriber.queue.get()
        if event.exit_code is not None:
            await websocket.send_text(json.dumps({"type": "exit", "code": event.exit_code}))
        else:
            await websocket.send_bytes(event.data)


async def _receive(websocket: WebSocket, session: terminals.Session) -> None:
    try:
        while True:
            try:
                message = json.loads(await websocket.receive_text())
            except ValueError:
                continue  # Not a message of this protocol.
            if not isinstance(message, dict):
                continue
            if message.get("type") == "input" and isinstance(message.get("data"), str):
                session.write(message["data"].encode())
            elif message.get("type") == "redraw":
                session.repaint()
            elif message.get("type") == "resize":
                cols, rows = message.get("cols"), message.get("rows")
                if isinstance(cols, int) and isinstance(rows, int) and 0 < cols < 1000:
                    session.resize(min(rows, 500), cols)
    except WebSocketDisconnect:
        return
