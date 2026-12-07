from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings, get_version
from app.core.logging import configure_logging
from app.routers import contact, health, interviews, me, profiles, webhooks


def create_app() -> FastAPI:
    configure_logging()
    settings = get_settings()

    app = FastAPI(title="Bondwise API", version=get_version())
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )
    app.include_router(health.router)
    app.include_router(me.router)
    app.include_router(interviews.router)
    app.include_router(profiles.router)
    app.include_router(webhooks.router)
    app.include_router(contact.router)
    return app


app = create_app()
