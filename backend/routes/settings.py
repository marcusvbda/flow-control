from fastapi import APIRouter

from backend.services.filesystem import JsonData
from backend.services.settings import load_settings

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("/bootstrap")
def bootstrap() -> JsonData:
    return load_settings()
