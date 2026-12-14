import os
from flask import Flask, jsonify
from .config import config_by_name
from .extensions import db, migrate, jwt, cache, cors


def create_app(config_name=None):
    if config_name is None:
        config_name = os.getenv("FLASK_ENV", "development")
    app = Flask(__name__)
    config_cls = config_by_name.get(config_name, config_by_name["production"])
    app.config.from_object(config_cls)
    if os.getenv("DATABASE_URL"):
        from .config import _normalize_db_url

        app.config["SQLALCHEMY_DATABASE_URI"] = _normalize_db_url(os.getenv("DATABASE_URL"))

    # Init extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cache.init_app(app)
    cors_origins = app.config.get("CORS_ORIGINS")
    cors.init_app(
        app,
        supports_credentials=True,
        resources={
            r"/*": {
                "origins": cors_origins,
                "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
                "allow_headers": ["Content-Type", "Authorization", "X-Requested-With"],
                "expose_headers": ["Content-Type", "Authorization"],
                "supports_credentials": True,
            }
        },
    )

    _orig_wsgi_app = app.wsgi_app

    def _prefix_api_middleware(environ, start_response):
        path = environ.get("PATH_INFO", "")
        if path and path not in ("/", "/health", "/api") and not path.startswith(("/api/", "/static/")):
            environ["PATH_INFO"] = f"/api{path}"
        return _orig_wsgi_app(environ, start_response)

    app.wsgi_app = _prefix_api_middleware

    # Register blueprints
    from .auth.routes import auth_bp
    from .accounts.routes import accounts_bp
    from .inventory.routes import inventory_bp
    from .enquiries.routes import enquiries_bp
    from .test_drives.routes import test_drives_bp
    from .favourites.routes import favourites_bp
    from .admin.routes import admin_bp

    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(accounts_bp, url_prefix="/api")
    app.register_blueprint(inventory_bp, url_prefix="/api")
    app.register_blueprint(enquiries_bp, url_prefix="/api")
    app.register_blueprint(test_drives_bp, url_prefix="/api")
    app.register_blueprint(favourites_bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/api")

    # Error handlers
    from .common.errors import register_error_handlers
    register_error_handlers(app)

    _db_ready = {"initialized": False}

    def _ensure_engine_cc_column():
        from sqlalchemy import inspect, text

        inspector = inspect(db.engine)
        if "cars" in inspector.get_table_names():
            cols = {col["name"] for col in inspector.get_columns("cars")}
            if "engine_cc" not in cols:
                db.session.execute(text("ALTER TABLE cars ADD COLUMN engine_cc INTEGER"))
                db.session.commit()

    def _ensure_db_initialized(force: bool = False):
        if (_db_ready["initialized"] and not force) or not app.config.get("SQLALCHEMY_DATABASE_URI"):
            return
        db.create_all()
        _ensure_engine_cc_column()
        from .seeds.catalog import ensure_seed_catalog

        ensure_seed_catalog(min_vehicles=6)
        _db_ready["initialized"] = True

    @app.before_request
    def _auto_init_tables():
        if not _db_ready["initialized"]:
            try:
                _ensure_db_initialized()
            except Exception:
                db.session.rollback()

    @app.get("/")
    def home():
        return jsonify(
            status="ok",
            msg="Simatei world api is running",
            database_configured=bool(os.getenv("DATABASE_URL")),
        )

    @app.get("/health")
    def health():
        from sqlalchemy import text
        from .common.uploads import ensure_supabase_bucket

        db_ok = False
        db_error = None
        tables_initialized = False
        if not os.getenv("DATABASE_URL"):
            db_error = "DATABASE_URL environment variable is not set"
        else:
            try:
                db.session.execute(text("SELECT 1"))
                db_ok = True
                _ensure_db_initialized(force=True)
                tables_initialized = True
            except Exception as exc:
                db.session.rollback()
                db_error = str(exc)

        storage_info = ensure_supabase_bucket()

        return jsonify(
            status="ok" if db_ok else "degraded",
            database_connected=db_ok,
            database_error=db_error,
            tables_initialized=tables_initialized,
            supabase_storage=storage_info,
        )

    return app