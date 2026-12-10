"""Development launcher: starts the FastAPI backend and the Vite dev server."""

import os
import secrets
import shutil
import signal
import socket
import subprocess
import sys
import time
import urllib.request
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FRONTEND = ROOT / "frontend"
VITE = FRONTEND / "node_modules" / "vite" / "bin" / "vite.js"

HOST = "127.0.0.1"
BACKEND_PORT = 8000
FRONTEND_PORT = 5173  # must match frontend/vite.config.ts
BACKEND_URL = f"http://{HOST}:{BACKEND_PORT}/api/health"
FRONTEND_URL = f"http://{HOST}:{FRONTEND_PORT}"
STARTUP_TIMEOUT = 30  # seconds

# Ignore HTTP_PROXY and friends: these requests never leave the machine.
http = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        return sock.connect_ex((HOST, port)) == 0


def check_running(processes):
    for name, process in processes.items():
        if process.poll() is not None:
            raise RuntimeError(f"{name} exited with code {process.returncode}")


def wait_until_ready(url, processes):
    deadline = time.monotonic() + STARTUP_TIMEOUT
    while time.monotonic() < deadline:
        check_running(processes)
        try:
            with http.open(url, timeout=1):
                return
        except OSError:
            time.sleep(0.2)
    raise RuntimeError(f"timed out waiting for {url}")


def stop(processes):
    for process in processes.values():
        if process.poll() is None:
            process.terminate()
    for process in processes.values():
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


def main():
    node = shutil.which("node")
    if node is None:
        sys.exit("Error: Node.js was not found on PATH.")
    if not VITE.exists():
        sys.exit("Error: frontend dependencies are missing. Run: npm install --prefix frontend")
    for port in (BACKEND_PORT, FRONTEND_PORT):
        if port_in_use(port):
            sys.exit(f"Error: port {port} is already in use.")

    # Treat Ctrl+C and `kill` the same way: raise KeyboardInterrupt.
    signal.signal(signal.SIGINT, signal.default_int_handler)
    signal.signal(signal.SIGTERM, signal.default_int_handler)

    token = secrets.token_urlsafe(32)  # new on every start

    processes = {}
    try:
        processes["Backend"] = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "backend.main:app",
                "--host",
                HOST,
                "--port",
                str(BACKEND_PORT),
                # Restart the backend when its code changes. The token comes from
                # the environment, so it stays the same across reloads.
                "--reload",
                "--reload-dir",
                "backend",
            ],
            cwd=ROOT,
            env={**os.environ, "VIBEFLOW_TOKEN": token},
        )
        # Vite is run with node directly (not `npm run dev`) so that there is
        # no intermediate process to leave orphaned on shutdown.
        processes["Frontend"] = subprocess.Popen([node, str(VITE)], cwd=FRONTEND)

        wait_until_ready(BACKEND_URL, processes)
        wait_until_ready(FRONTEND_URL, processes)

        print(f"\nVibeFlow is running at {FRONTEND_URL} (Ctrl+C to stop)\n", flush=True)
        # In the fragment (after #), the token is never sent to the server.
        app_url = f"{FRONTEND_URL}/#token={token}"
        if not webbrowser.open(app_url):
            print(f"Could not open a browser. Open this URL: {app_url}", flush=True)

        while True:
            check_running(processes)
            time.sleep(0.5)
    except KeyboardInterrupt:
        print("\nStopping...")
    except (RuntimeError, OSError) as error:
        sys.exit(f"Error: {error}")
    finally:
        # A second Ctrl+C must not interrupt the cleanup.
        signal.signal(signal.SIGINT, signal.SIG_IGN)
        signal.signal(signal.SIGTERM, signal.SIG_IGN)
        stop(processes)


if __name__ == "__main__":
    main()
