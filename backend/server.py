"""Backend entry point inside the desktop app (bundled with PyInstaller)."""

import os
import sys
import threading

import uvicorn

from backend.main import app


def main():
    server = uvicorn.Server(
        uvicorn.Config(
            app,
            host="127.0.0.1",
            port=int(os.environ["FLOWCONTROL_PORT"]),
            timeout_graceful_shutdown=3,
        )
    )

    def stop_when_app_exits():
        # The desktop app holds the other end of stdin. EOF means that it is
        # gone (closed or crashed), so the backend must not stay running.
        sys.stdin.buffer.read()
        server.should_exit = True

    threading.Thread(target=stop_when_app_exits, daemon=True).start()
    server.run()


if __name__ == "__main__":
    main()
