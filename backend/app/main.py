import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
import os
from pathlib import Path

# ─── Logging ─────────────────────────────────────────────────────────────────
logger = logging.getLogger("aisezim")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")

app = FastAPI(
    title="SENIMEN API",
    description="Backend for SENIMEN Educational & Psychological Platform",
    version="2.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS (Strict Whitelist — NO wildcards) ──────────────────────────────────
from app.core.config import settings

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "Cookie", "Accept"],
    expose_headers=["Set-Cookie"],
)

# ─── Global Exception Handler (Prevents StackTrace Leaks) ───────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """
    Catch all unhandled exceptions and return a sanitized JSON response.
    Internal details are logged server-side but NEVER exposed to the client.
    """
    logger.error(
        "Unhandled exception on %s %s: %s",
        request.method,
        request.url.path,
        str(exc),
        exc_info=True,
    )
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "code": 500,
            "message": "Произошла внутренняя ошибка сервера. Обратитесь к администратору.",
        },
    )


from app.api.router import api_router
from app.api.v1 import (
    auth, users, assessments, mood, chat, appointments, intakes, analytics,
    podcasts, leaderboard, admin, qa, departments,
)

# ─── Static files (audio, uploads) ───────────────────────────────────────────
static_dir = str(Path(settings.local_storage_path).resolve())
os.makedirs(static_dir, exist_ok=True)
app.mount("/static", StaticFiles(directory=static_dir), name="static")

# ─── Routes ──────────────────────────────────────────────────────────────────
app.include_router(api_router)

# List routes are declared as ".../" (e.g. /api/v1/assessments/). A request without the slash used to
# get a 307 to this container's internal host (http://backend:8000/...), which browsers cannot reach
# behind the Next.js proxy. Serve such requests directly instead of redirecting.
def _collect_slash_routes(router, prefix: str = "") -> set:
    paths = set()
    for route in router.routes:
        path = getattr(route, "path", None)
        if path and path.endswith("/") and len(path) > 1:
            paths.add((prefix + path).rstrip("/"))
    return paths


_SLASH_ROUTES = set()
for _module in (auth, users, assessments, mood, chat, appointments, intakes, analytics,
                podcasts, leaderboard, admin, qa, departments):
    _SLASH_ROUTES |= _collect_slash_routes(_module.router, api_router.prefix)


class _TrailingSlashMiddleware:
    def __init__(self, asgi_app):
        self.app = asgi_app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http" and scope.get("path") in _SLASH_ROUTES:
            scope = dict(scope, path=scope["path"] + "/", raw_path=(scope["path"] + "/").encode())
        await self.app(scope, receive, send)


app.add_middleware(_TrailingSlashMiddleware)


# ─── Health check ────────────────────────────────────────────────────────────
@app.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "ok",
        "service": "SENIMEN API",
        "version": "2.1.0",
    }


@app.get("/", tags=["System"])
async def root():
    return {
        "message": "SENIMEN API",
        "docs": "/docs",
        "health": "/health",
    }
