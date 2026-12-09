import os

from fastapi import APIRouter, Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routes import health, settings, system
from backend.services.auth import require_token

app = FastAPI(title="FlowControl")

# The desktop WebView calls the backend from another origin (the browser setup
# does not: it goes through the Vite proxy).
origins = ["tauri://localhost", "http://tauri.localhost"]  # macOS/Linux, Windows
if dev_origin := os.environ.get("FLOWCONTROL_DEV_ORIGIN"):
    origins.append(dev_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type"],
)

# Public routes: no token required.
app.include_router(health.router, prefix="/api")

# Protected routes: include new routers here so that they require the token.
api = APIRouter(prefix="/api", dependencies=[Depends(require_token)])
api.include_router(settings.router)
api.include_router(system.router)

app.include_router(api)
