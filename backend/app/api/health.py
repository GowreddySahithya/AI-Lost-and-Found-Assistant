from fastapi import APIRouter, status
from app.schemas.health import HealthResponse

router = APIRouter(tags=["Health Check"])


@router.get(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="System Health Check",
    description="Returns operational status of the API backend service."
)
async def health_check():
    """
    Sample health-check endpoint.
    Returns {"status": "ok"}.
    """
    return HealthResponse(status="ok")
