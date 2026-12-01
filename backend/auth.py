import logging
import secrets
from pathlib import Path

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from config import settings, BASE_DIR

logger = logging.getLogger("uvicorn.error")
_bearer = HTTPBearer(auto_error=False)
_TOKEN_FILE = Path(BASE_DIR) / "database" / "admin_token.txt"


def ensure_admin_token():
    if settings.ADMIN_TOKEN:
        return
    if _TOKEN_FILE.exists():
        settings.ADMIN_TOKEN = _TOKEN_FILE.read_text(encoding="utf-8").strip()
    else:
        _TOKEN_FILE.parent.mkdir(parents=True, exist_ok=True)
        settings.ADMIN_TOKEN = secrets.token_urlsafe(32)
        _TOKEN_FILE.write_text(settings.ADMIN_TOKEN, encoding="utf-8")
    logger.warning("ADMIN_TOKEN ayarlı değil — oluşturulan token %s dosyasında: %s", _TOKEN_FILE, settings.ADMIN_TOKEN)


def require_admin(credentials: HTTPAuthorizationCredentials | None = Depends(_bearer)):
    if credentials is None or not secrets.compare_digest(credentials.credentials, settings.ADMIN_TOKEN):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Yetkisiz erişim",
            headers={"WWW-Authenticate": "Bearer"},
        )
