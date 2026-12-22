from fastapi import FastAPI

from app.core.config import settings
from app.api.routes.health import router as health_router
from app.api.routes.recommendations import router as recommendations_router


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-Based Cognitive Gaming and Memory Assistance Platform"
)

app.include_router(health_router)
app.include_router(recommendations_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to Cognitive Care AI Service",
        "version": settings.app_version
    }
