# FlowControl

Hello World boilerplate: a FastAPI backend and a React + TypeScript + Vite frontend.

## Requirements

- Python 3.10 or newer
- Node.js 20.19+ or 22.12+, with npm

## Install

Run from the project root:

```sh
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
python -m pip install -r requirements.txt
npm install --prefix frontend
```

(On Windows, create the environment with `python -m venv .venv`.)

## Run

```sh
source .venv/bin/activate
python run.py
```

The browser opens <http://127.0.0.1:5173> once both servers are ready.
Press `Ctrl+C` to stop both.

## Startup token

`run.py` generates a random token on every start and opens the app at
`/#token=...`. The frontend ([backend.ts](frontend/src/backend.ts)) reads it and
keeps it in memory only. It stays in the address bar so that a reload works.
After restarting `run.py`, use the new tab: older tabs hold an expired token.

The backend receives the same token in the `FLOWCONTROL_TOKEN` environment
variable. Every endpoint except `GET /api/health` requires the header
`Authorization: Bearer <token>` and otherwise answers `401`. To add endpoints,
create a router in `backend/routes/` and include it in the `api` router in
[main.py](backend/main.py) so that it is protected.

Neither server reloads Python code automatically: restart `run.py` after
changing the backend. Frontend changes hot-reload.

### Run the servers separately

```sh
FLOWCONTROL_TOKEN=dev python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
npm run dev --prefix frontend      # in a second terminal
```

Then open <http://127.0.0.1:5173/#token=dev>.

## Check the frontend build

```sh
npm run build --prefix frontend    # type-checks, then builds to frontend/dist
```

## Structure

```text
run.py              development launcher (the only code that opens a browser)
requirements.txt    Python dependencies
backend/main.py     FastAPI app: wires up the routes
backend/services/   auth.py: token check (require_token)
backend/routes/     health.py (public), hello.py (protected)
backend/server.py   backend entry point inside the desktop app
build_desktop.py    builds the desktop app
frontend/src-tauri/ Tauri (desktop) project
frontend/src/       React app
frontend/vite.config.ts   dev server and /api proxy
```

## How the two parts communicate

The page calls the relative URL `/api/hello` (with React Query). In development the Vite server on
port 5173 proxies `/api/*` to Uvicorn on port 8000, so the browser sees a single
origin and no CORS configuration is needed.

## Desktop app (Tauri)

> The Rust code has not been compiled yet, so treat the first build as a test.

### One-time setup

1. Apple command line tools (macOS): `xcode-select --install`
2. Rust, using the official installer from <https://rustup.rs>:

   ```sh
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

   Open a new terminal afterwards.
3. Build dependencies, from the project root:

   ```sh
   source .venv/bin/activate
   python -m pip install -r requirements-desktop.txt
   npm install --prefix frontend
   ```

### Develop and build

```sh
source .venv/bin/activate
python build_desktop.py --dev   # desktop window with frontend hot reload
python build_desktop.py         # installable app
```

Stop `run.py` before `--dev`: both use port 5173. The first compilation takes
several minutes. After changing Python code, run the command again, because the
backend is bundled before Tauri starts.

The build output is in `frontend/src-tauri/target/release/bundle/`
(on macOS, `macos/FlowControl.app` and `dmg/FlowControl_*.dmg`).

### Other platforms and distribution

- Each system must be built on that system (Windows on Windows, Linux on Linux),
  because PyInstaller cannot cross-compile. A CI matrix can do this. See
  <https://tauri.app/start/prerequisites/> for each system's requirements.
- The macOS build is not signed or notarized. It is meant for your own machine;
  distributing it requires an Apple Developer account.
- Change `identifier` in `frontend/src-tauri/tauri.conf.json` to your own domain
  before publishing, and replace the default icons with `npm run tauri icon <image>`
  (run inside `frontend/`).

### How it works

On each launch the Rust code generates a new token, picks a free port and starts
the bundled backend with both. The frontend asks Tauri for them with
`invoke('backend_config')`. When the app exits, the backend's stdin closes and
the backend shuts itself down.
