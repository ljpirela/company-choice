from fastapi import APIRouter

router = APIRouter(prefix="/api/health", tags=["health"])


@router.get("")
def health_check():
    """Confirma que la API está levantada."""
    return {"status": "ok"}