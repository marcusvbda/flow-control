from fastapi import APIRouter, Depends, FastAPI

from backend.routes import health, hello
from backend.services.auth import require_token

app = FastAPI(title="FlowControl")

# Public routes: no token required.
app.include_router(health.router, prefix="/api")

# Protected routes: include new routers here so that they require the token.
api = APIRouter(prefix="/api", dependencies=[Depends(require_token)])
api.include_router(hello.router)

app.include_router(api)
