from fastapi import APIRouter

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("/bootstrap")
def bootstrap() -> dict[str, bool]:
    return {"showOnboard": False}
