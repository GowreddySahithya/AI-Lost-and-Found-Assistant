from fastapi import APIRouter
from app.api import health

api_router = APIRouter()

# Include health router endpoints
api_router.include_router(health.router)
