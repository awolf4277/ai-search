# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.logging_config import configure_logging, logger
from app.routes.health import router as health_router
from app.routes.search import router as search_router

configure_logging()
settings = get_settings()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="0.1.0",
)

# CORS
origins = settings.BACKEND_CORS_ORIGINS or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(health_router)
app.include_router(search_router)

@app.get("/")
async def index():
    logger.info("Index route hit")
    return {
        "ok": True,
        "service": "ai-search",
        "routes": ["/health", "/search?q=python"],
    }
