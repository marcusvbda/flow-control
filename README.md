# VibeFlow

Plan and run work on your projects with AI tools (Claude Code, Codex) on your machine: a FastAPI
backend and a React + TypeScript + Vite frontend, also packaged as a desktop app. Works on macOS,
Windows and Linux.

## Requirements

- Python 3.11 or newer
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
python dev.py
```

The browser opens <http://127.0.0.1:5173> once both servers are ready.
Press `Ctrl+C` to stop both.

## Startup token

`dev.py` generates a random token on every start and opens the app at
`/#token=...`. At startup the frontend
([stores/backend.ts](frontend/src/stores/backend.ts)) moves it into a Zustand
store and removes it from the address bar. The store is saved in
`sessionStorage`, so the token survives navigation, reloads and typing another
address in the same tab, and is erased when the tab is closed. A new tab needs
the URL with the token. After restarting `dev.py`, use the new tab it opens:
older tabs hold an expired token.

The backend receives the same token in the `VIBEFLOW_TOKEN` environment
variable. Every endpoint except `GET /api/health` requires the header
`Authorization: Bearer <token>` and otherwise answers `401`. To add endpoints,
create a router in `backend/routes/` and include it in the `api` router in
[main.py](backend/main.py) so that it is protected.

`dev.py` reloads both servers on changes: the frontend hot-reloads, and the
backend restarts when a file in `backend/` changes (`uvicorn --reload`).

## System endpoints

The backend is what talks to the operating system, so that the browser setup
(`python dev.py`) and the desktop app behave the same way
([routes/system.py](backend/routes/system.py)):

- `GET /api/system/default-workspace-dir`: where the workspace goes by default,
  the folder `VibeFlow` inside the Documents folder of the user.
- `GET /api/system/permissions`: on macOS, the folders that the user has to allow before the app
  is used (Documents, Desktop and Downloads). Empty on Windows and Linux, which do not ask.
- `POST /api/system/reset-settings`: erases `settings.json`, so that the app
  shows the onboarding again.
- `POST /api/system/pick-directory`: opens the native folder picker and
  returns `{ "path": ... }` (`null` if cancelled). It uses `osascript` on
  macOS, PowerShell on Windows and `zenity` or `kdialog` on Linux.

### Run the servers separately

```sh
VIBEFLOW_TOKEN=dev python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
npm run dev --prefix frontend      # in a second terminal
```

Then open <http://127.0.0.1:5173/#token=dev>.

## Check the frontend build

```sh
npm run build --prefix frontend    # type-checks, then builds to build/frontend
```

## React Compiler

The compiler is enabled in [vite.config.ts](frontend/vite.config.ts): components are
memoized automatically, so `useMemo`, `useCallback` and `memo` are rarely needed.

## Formatting

In VS Code, with the recommended extensions, files are formatted on save:
Prettier for the frontend, Ruff for Python. To format everything:

```sh
python -m pip install -r requirements-dev.txt   # once: installs Ruff
ruff format .
npm run format --prefix frontend
```

## Structure

```text
dev.py              development launcher (the only code that opens a browser)
prod.py             builds the desktop app
requirements.txt    Python dependencies
scripts/            check_terminal.py: checks the terminal of the app on this system
backend/main.py     FastAPI app: wires up the routes
backend/server.py   backend entry point inside the desktop app
backend/routes/     the endpoints
backend/services/   what they do: flows, runs, terminals, settings, the operating system
backend/prompts/    the texts that are given to the AI tools
build/src-tauri/    Tauri (desktop) project (sources are versioned)
package.json        Tauri CLI
build/dist/         installers created by prod.py
build/frontend/     compiled frontend
build/pyinstaller/  PyInstaller temporary files
frontend/src/       React app
frontend/src/App.tsx      routes: one per screen
frontend/src/Layout.tsx   menu shared by all screens
frontend/src/screens/     the screens
frontend/src/services/    backend.ts: api(), the fetch for the backend
frontend/src/stores/      backend.ts: backend address and token (Zustand)
frontend/vite.config.ts   dev server and /api proxy
```

## Code review

A flow with all its tasks done is only completed after the user approves its code. The app takes a
picture of the project folder before and after each run of the flow, in a git repository of its
own (`<workspace>/projects/<id>/.snapshots`), and the Code Review screen shows the difference. The
repository of the project is never written to, and a project does not need to have one. Git has to
be installed. Two flows that run at the same time on one project can each list files of the other.

## How the two parts communicate

The page calls relative URLs under `/api/` (with React Query). In development the Vite server on
port 5173 proxies them to Uvicorn on port 8000, so the browser sees a single origin and no CORS
configuration is needed. The terminal of a run is a WebSocket under the same path.

## Desktop app (Tauri)

### One-time setup

1. Apple command line tools (macOS): `xcode-select --install`. On Windows, the Microsoft C++
   Build Tools and WebView2 (see <https://tauri.app/start/prerequisites/>)
2. Rust, using the official installer from <https://rustup.rs>:

   ```sh
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

   Open a new terminal afterwards.
3. Build dependencies, from the project root:

   ```sh
   source .venv/bin/activate
   python -m pip install -r requirements-desktop.txt
   npm install                      # Tauri CLI
   npm install --prefix frontend
   ```

### Develop and build

```sh
source .venv/bin/activate
python prod.py --dev   # desktop window with frontend hot reload
python prod.py         # installable app
```

Stop `dev.py` before `prod.py --dev`: both use port 5173. The first compilation takes
several minutes. After changing Python code, run the command again, because the
backend is bundled before Tauri starts.

`prod.py` copies the installer to `build/dist/`. On macOS:

| File | Use |
|---|---|
| `build/dist/VibeFlow_<version>_aarch64.dmg` | **the file to publish for download** |
| `build/src-tauri/target/release/bundle/macos/VibeFlow.app` | the app itself, to run locally |

The version comes from `version` in `build/src-tauri/tauri.conf.json`. Git
ignores only the generated folders in `build/` (see `.gitignore`): do not delete
the whole folder to clean a build. A build overwrites the installer of the same
version.

If the build fails while creating the `.dmg`, run `CI=true python prod.py`, which
skips the step where Finder arranges the installer window. A failed attempt can
leave a disk image mounted; eject it before trying again.

### Other platforms and distribution

- Without a Windows machine: run the "Desktop app" workflow in the Actions tab of GitHub. It builds
  the installers for Windows and macOS
  ([.github/workflows/desktop.yml](.github/workflows/desktop.yml)).
- Each system must be built on that system (Windows on Windows, Linux on Linux),
  because PyInstaller cannot cross-compile. A CI matrix can do this. See
  <https://tauri.app/start/prerequisites/> for each system's requirements.
- The `aarch64` build is for Apple Silicon Macs. Intel Macs need their own build.
- The macOS build has an ad-hoc signature and is **not notarized**. On another
  Mac, the first launch is blocked until the user allows it in System Settings >
  Privacy & Security. Removing that warning requires an Apple Developer account.
- `hardenedRuntime` is off because it blocks the Python library loaded by the
  bundled backend. Notarization requires it, so it will then have to be turned on
  together with the `com.apple.security.cs.disable-library-validation` entitlement.
- Change `identifier` in `build/src-tauri/tauri.conf.json` to your own domain
  before publishing, and replace the default icons with `TAURI_APP_PATH="$PWD/build/src-tauri"
  npm run tauri icon <image>` (run in the project root).

### How it works

On each launch the Rust code generates a new token, picks a free port and starts
the bundled backend with both. Before the page loads, it sets
`window.__BACKEND__` with the address and token, so every screen can use
`useBackendStore` or `api()` right away. Queries
retry while the backend is still starting. When the app exits, the backend's stdin closes and
the backend shuts itself down.
