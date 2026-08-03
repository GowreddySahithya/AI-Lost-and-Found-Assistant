from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Schema for system health check endpoint response."""
    status: str = Field(default="ok", description="Current operational status of the service")

    model_config = {
        "json_schema_extra": {
            "example": {
                "status": "ok"
            }
        }
    }
