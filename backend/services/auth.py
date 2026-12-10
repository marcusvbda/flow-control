import os
import secrets
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

# Set by whoever starts the backend (dev.py or the Tauri app).
TOKEN = os.environ.get("FLOWCONTROL_TOKEN", "")

bearer = HTTPBearer(auto_error=False)


def require_token(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> None:
    # With no token configured, every request is rejected.
    if (
        not TOKEN
        or credentials is None
        or not secrets.compare_digest(credentials.credentials.encode(), TOKEN.encode())
    ):
        raise HTTPException(401, "Unauthorized", headers={"WWW-Authenticate": "Bearer"})
