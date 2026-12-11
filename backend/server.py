"""Backend entry point inside the desktop app (bundled with PyInstaller)."""

import json
import os
import sys
import threading

import uvicorn

from backend.main import app
from backend.services import notices, runs

# The desktop app reads this line of the output as a notification to show (see lib.rs).
NOTICE = "@@vibeflow-notice@@ "


def tell(notice: dict) -> None:
    # In one write, so that a line of the log does not get in the middle of it.
    sys.stdout.write(f"{NOTICE}{json.dumps(notice)}\n")
    sys.stdout.flush()


def main():
    server = uvicorn.Server(
        uvicorn.Config(
            app,
            host="127.0.0.1",
            port=int(os.environ["VIBEFLOW_PORT"]),
            timeout_graceful_shutdown=3,
        )
    )

    def stop_when_app_exits():
        # The desktop app holds the other end of stdin. EOF means that it is
        # gone (closed or crashed), so the backend must not stay running.
        sys.stdin.buffer.read()
        server.should_exit = True

    threading.Thread(target=stop_when_app_exits, daemon=True).start()
    notices.listen(tell)
    threading.Thread(target=runs.watch_waiting, daemon=True).start()
    server.run()


if __name__ == "__main__":
    main()
