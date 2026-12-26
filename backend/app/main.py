
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db

# API routes
from app.api.routes import (
    health_routes,
    database_routes,
    project_routes,
    requirement_routes,
    test_routes,
    execution_routes,
    report_routes,
    failure_analysis_routes,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables when the application starts
    init_db()
    print("TestPilot AI database initialized")

    yield

    print("TestPilot AI shutting down")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Autonomous AI Software Testing Agent",
    debug=settings.DEBUG,
    lifespan=lifespan,
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(
    health_routes.router,
    prefix=settings.API_PREFIX,
)

app.include_router(
    database_routes.router,
    prefix=settings.API_PREFIX,
)

app.include_router(
    project_routes.router,
    prefix=settings.API_PREFIX,
)

app.include_router(
    requirement_routes.router,
    prefix=settings.API_PREFIX,
)

app.include_router(
    test_routes.router,
    prefix=settings.API_PREFIX,
)

app.include_router(
    execution_routes.router,
    prefix=settings.API_PREFIX,
)

app.include_router(
    report_routes.router,
    prefix=settings.API_PREFIX,
)

app.include_router(
    failure_analysis_routes.router,
    prefix=settings.API_PREFIX,
)


@app.get("/")
def root():
    return {
        "success": True,
        "application": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "message": "TestPilot AI API is running",
        "documentation": "/docs",
    }


@app.get("/api-status")
def api_status():
    return {
        "success": True,
        "status": "online",
        "application": settings.APP_NAME,
    }
