from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import OperationalError

from app.account_db import probe_account_database
from app.core.config import settings
from app.db import init_db
from app.routers import account, admin, analyzer, articles, auth, chat, consents, education, facilities, preferences, support, tracker, tracking, users, verification


@asynccontextmanager
async def lifespan(_app: FastAPI):
    settings.check_secrets()
    init_db()
    probe_account_database()
    yield


def _cors(application: FastAPI) -> None:
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


app = FastAPI(title="HerRise Health API", lifespan=lifespan)
_cors(app)

api = FastAPI()
_cors(api)
api.include_router(auth.router)
api.include_router(verification.router)
api.include_router(articles.router)
api.include_router(tracking.router)
api.include_router(tracker.router)
api.include_router(facilities.router)
api.include_router(chat.router)
api.include_router(users.router)
api.include_router(preferences.router)
api.include_router(consents.router)
api.include_router(account.router)
api.include_router(admin.router)
api.include_router(education.router)
api.include_router(support.router)
api.include_router(analyzer.router)
app.mount("/api/v1", api)


@api.exception_handler(OperationalError)
async def account_database_down(_request, _exc):
    return JSONResponse(
        status_code=503,
        content={
            "detail": {
                "error": "database_unavailable",
                "message": "The account database did not respond.",
            }
        },
    )


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
