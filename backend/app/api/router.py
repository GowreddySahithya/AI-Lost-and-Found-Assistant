from fastapi import APIRouter
from app.api import health, auth, items, matches

api_router = APIRouter()

# Health check (no auth)
api_router.include_router(health.router)

# Authentication routes
api_router.include_router(auth.router)

# Item reporting routes
api_router.include_router(items.router)

# AI Match history routes
api_router.include_router(matches.router)
