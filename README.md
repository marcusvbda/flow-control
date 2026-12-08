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
`/#token=...`. The frontend ([token.ts](frontend/src/token.ts)) reads it and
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
backend/auth.py     token check (require_token)
backend/routes/     health.py (public), hello.py (protected)
frontend/src/       React app
frontend/vite.config.ts   dev server and /api proxy
```

## How the two parts communicate

The page calls the relative URL `/api/hello` (with React Query). In development the Vite server on
port 5173 proxies `/api/*` to Uvicorn on port 8000, so the browser sees a single
origin and no CORS configuration is needed.

## Later: Tauri

Tauri will serve the compiled frontend without Vite, so there will be no proxy.
At that point:

- build the frontend with `VITE_API_BASE_URL=http://127.0.0.1:8000`;
- add CORS middleware to the backend that allows the Tauri WebView's origin.
