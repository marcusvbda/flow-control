from typing import Any

from fastapi import APIRouter

from backend.services.settings import load_settings

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("/bootstrap")
def bootstrap() -> dict[str, Any]:
    return load_settings()
