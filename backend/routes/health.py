from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    """The launcher uses this to know that the backend is ready."""
    return {"status": "ok"}
