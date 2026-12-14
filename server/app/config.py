import os
from datetime import timedelta
from typing import List, Optional
from dotenv import load_dotenv

load_dotenv()

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEFAULT_CLIENT_DIST = os.path.join(REPO_ROOT, "client", "dist")


def _extract_supabase_ref(supabase_url: Optional[str]) -> Optional[str]:
    if not supabase_url:
        return None
    from urllib.parse import urlparse

    host = urlparse(supabase_url.strip()).hostname or ""
    if host.endswith(".supabase.co"):
        return host.split(".")[0]
    return None


def _normalize_db_url(url: Optional[str], fallback: str = "sqlite:///:memory:") -> str:
    if not url or not url.strip():
        return fallback
    cleaned = url.strip().strip('"').strip("'")
    if cleaned.startswith("postgres://"):
        cleaned = cleaned.replace("postgres://", "postgresql://", 1)

    import re
    from urllib.parse import quote, unquote

    # Rewrite IPv6-only Supabase direct host (db.<ref>.supabase.co) to IPv4 Supavisor pooler
    direct_match = re.search(r"@db\.([a-z0-9]+)\.supabase\.co(?::\d+)?", cleaned)
    if direct_match:
        ref = direct_match.group(1)
        pooler_region = os.getenv("SUPABASE_POOLER_REGION", "aws-0-eu-west-1")
        cleaned = re.sub(
            r"@db\.[a-z0-9]+\.supabase\.co(?::\d+)?",
            f"@{pooler_region}.pooler.supabase.com:5432",
            cleaned,
            count=1,
        )
        if "://postgres:" in cleaned:
            cleaned = cleaned.replace("://postgres:", f"://postgres.{ref}:", 1)

    if ".pooler.supabase.com" in cleaned and "://postgres:" in cleaned:
        ref = _extract_supabase_ref(os.getenv("SUPABASE_URL"))
        if ref:
            cleaned = cleaned.replace("://postgres:", f"://postgres.{ref}:", 1)

    # Normalize credentials (strip accidental [PASSWORD] brackets and URL-encode special chars)
    if "://" in cleaned and "@" in cleaned:
        scheme, rest = cleaned.split("://", 1)
        userinfo, hostpart = rest.rsplit("@", 1)
        if ":" in userinfo:
            user, raw_pw = userinfo.split(":", 1)
            if raw_pw.startswith("[") and raw_pw.endswith("]"):
                raw_pw = raw_pw[1:-1]
            decoded_pw = unquote(raw_pw)
            encoded_pw = quote(decoded_pw, safe="")
            cleaned = f"{scheme}://{user}:{encoded_pw}@{hostpart}"

    if cleaned.startswith("postgresql+psycopg://"):
        try:
            import psycopg  # noqa: F401
        except ImportError:
            cleaned = cleaned.replace("postgresql+psycopg://", "postgresql+psycopg2://", 1)
    return cleaned


def _normalize_origin(raw: Optional[str]) -> Optional[str]:
    if not raw or not raw.strip():
        return None
    val = raw.strip().rstrip("/")
    if not val.startswith(("http://", "https://")):
        val = f"https://{val}"
    return val


def _resolve_app_base_url() -> str:
    for env_key in ("APP_BASE_URL", "RAILWAY_PUBLIC_DOMAIN", "RAILWAY_STATIC_URL"):
        origin = _normalize_origin(os.getenv(env_key))
        if origin:
            return origin
    port = os.getenv("PORT", "5000")
    return f"http://localhost:{port}"


def _build_default_cors_origins() -> List[str]:
    origins: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:5000",
        "http://localhost:8080",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5000",
        "http://127.0.0.1:8080",
        r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
        r"^https://[a-z0-9-]+\.up\.railway\.app$",
    ]
    for env_key in ("APP_BASE_URL", "RAILWAY_PUBLIC_DOMAIN", "RAILWAY_STATIC_URL"):
        origin = _normalize_origin(os.getenv(env_key))
        if origin and origin not in origins:
            origins.insert(0, origin)
    return origins


def _parse_cors_origins(raw: Optional[str]) -> List[str]:
    defaults = _build_default_cors_origins()
    if not raw or raw.strip() == "*":
        return defaults
    parsed = [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]
    for origin in defaults:
        if origin not in parsed:
            parsed.append(origin)
    return parsed


def _resolve_cache_type() -> str:
    if os.getenv("REDIS_URL"):
        try:
            import redis  # noqa: F401
            return "RedisCache"
        except ImportError:
            return "SimpleCache"
    return "SimpleCache"


class BaseConfig:
    SECRET_KEY = os.getenv("SECRET_KEY") or "dev-change-me-secret-key"
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or "dev-change-me-jwt-secret-key-32bytes"
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES_DAYS") or 7))
    UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "static", "uploads", "cars")
    CLIENT_DIST_DIR = os.getenv("CLIENT_DIST_DIR") or DEFAULT_CLIENT_DIST

    APP_BASE_URL = _resolve_app_base_url()
    GOOGLE_CLIENT_ID = (
        os.getenv("GOOGLE_CLIENT_ID") or os.getenv("VITE_GOOGLE_CLIENT_ID") or ""
    ).strip()

    SUPABASE_URL = (os.getenv("SUPABASE_URL") or "").rstrip("/")
    SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_KEY")
    SUPABASE_STORAGE_BUCKET = os.getenv("SUPABASE_STORAGE_BUCKET", "car-images")

    CORS_ORIGINS = _parse_cors_origins(os.getenv("CORS_ORIGINS"))
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB request limit

    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True}

    CACHE_TYPE = "SimpleCache"
    CACHE_DEFAULT_TIMEOUT = 300

    CELERY_BROKER_URL = os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/0")
    CELERY_RESULT_BACKEND = os.getenv("CELERY_RESULT_BACKEND", "redis://localhost:6379/0")

    BCRYPT_ROUNDS = int(os.getenv("BCRYPT_ROUNDS") or 10)
    BUSINESS_HOURS_START = int(os.getenv("BUSINESS_HOURS_START") or 8)
    BUSINESS_HOURS_END = int(os.getenv("BUSINESS_HOURS_END") or 18)
    ADMIN_CONTACT_PHONE = os.getenv("ADMIN_CONTACT_PHONE", "+254 740 892 332")


class DevelopmentConfig(BaseConfig):
    DEBUG = True
    SQLALCHEMY_DATABASE_URI = _normalize_db_url(
        os.getenv("DATABASE_URL"),
        fallback="postgresql://dev:car_db2026@localhost:5432/car_db",
    )


class StagingConfig(BaseConfig):
    DEBUG = False
    SQLALCHEMY_DATABASE_URI = _normalize_db_url(os.getenv("DATABASE_URL"))
    CACHE_TYPE = _resolve_cache_type()
    CACHE_REDIS_URL = os.getenv("REDIS_URL")


class ProductionConfig(BaseConfig):
    DEBUG = False
    SQLALCHEMY_DATABASE_URI = _normalize_db_url(os.getenv("DATABASE_URL"))
    CACHE_TYPE = _resolve_cache_type()
    CACHE_REDIS_URL = os.getenv("REDIS_URL")


config_by_name = {
    "development": DevelopmentConfig,
    "staging": StagingConfig,
    "production": ProductionConfig,
}
