import os
from flask import Flask, jsonify, send_from_directory
from .config import config_by_name, _normalize_db_url, _parse_cors_origins, _resolve_app_base_url
from .extensions import db, migrate, jwt, cache, cors


def create_app(config_name=None):
    if config_name is None:
        config_name = os.getenv("FLASK_ENV", "production")

    app = Flask(__name__, static_folder="static", static_url_path="/static")
    config_cls = config_by_name.get(config_name, config_by_name["production"])
    app.config.from_object(config_cls)

    if os.getenv("DATABASE_URL"):
        app.config["SQLALCHEMY_DATABASE_URI"] = _normalize_db_url(os.getenv("DATABASE_URL"))

    # Re-evaluate dynamic runtime env vars (e.g., Railway RAILWAY_PUBLIC_DOMAIN / APP_BASE_URL)
    app.config["APP_BASE_URL"] = _resolve_app_base_url()
    app.config["CORS_ORIGINS"] = _parse_cors_origins(os.getenv("CORS_ORIGINS"))
    if os.getenv("GOOGLE_CLIENT_ID") or os.getenv("VITE_GOOGLE_CLIENT_ID"):
        app.config["GOOGLE_CLIENT_ID"] = (
            os.getenv("GOOGLE_CLIENT_ID") or os.getenv("VITE_GOOGLE_CLIENT_ID") or ""
        ).strip()
    if os.getenv("CLIENT_DIST_DIR"):
        app.config["CLIENT_DIST_DIR"] = os.getenv("CLIENT_DIST_DIR")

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
            r"/api/*": {
                "origins": cors_origins,
                "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
                "allow_headers": ["Content-Type", "Authorization", "X-Requested-With"],
                "expose_headers": ["Content-Type", "Authorization"],
                "supports_credentials": True,
            },
            r"/health": {
                "origins": cors_origins,
                "methods": ["GET", "OPTIONS"],
            },
        },
    )

    # Register blueprints under /api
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
        tables = set(inspector.get_table_names())
        if "cars" in tables:
            cols = {col["name"] for col in inspector.get_columns("cars")}
            if "engine_cc" not in cols:
                db.session.execute(text("ALTER TABLE cars ADD COLUMN engine_cc INTEGER"))
                db.session.commit()
        if "users" in tables:
            user_cols = {col["name"] for col in inspector.get_columns("users")}
            if "marketing_opt_in" not in user_cols:
                db.session.execute(
                    text("ALTER TABLE users ADD COLUMN marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE")
                )
                db.session.commit()
            if "marketing_consent_updated_at" not in user_cols:
                db.session.execute(
                    text("ALTER TABLE users ADD COLUMN marketing_consent_updated_at TIMESTAMP")
                )
                db.session.commit()

    def _ensure_db_initialized(force: bool = False):
        if (_db_ready["initialized"] and not force) or not app.config.get("SQLALCHEMY_DATABASE_URI"):
            return
        db.create_all()
        _ensure_engine_cc_column()
        if os.getenv("AUTO_SEED_CATALOG", "").lower() == "true":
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

    @app.get("/api/config")
    def public_config():
        return jsonify(
            google_client_id=app.config.get("GOOGLE_CLIENT_ID") or None,
            app_base_url=app.config.get("APP_BASE_URL"),
            admin_phone=app.config.get("ADMIN_CONTACT_PHONE", "+254 740 892 332"),
        )

    @app.route("/api/<path:_unknown>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
    def api_not_found(_unknown):
        return jsonify(error="API endpoint not found"), 404

    @app.get("/health")
    def health():
        from sqlalchemy import text
        from .common.uploads import ensure_supabase_bucket

        db_ok = False
        db_error = None
        tables_initialized = False
        if not os.getenv("DATABASE_URL") and not app.config.get("SQLALCHEMY_DATABASE_URI"):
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
        dist_dir = app.config.get("CLIENT_DIST_DIR")
        frontend_built = bool(dist_dir and os.path.isfile(os.path.join(dist_dir, "index.html")))

        return jsonify(
            status="ok" if db_ok else "degraded",
            database_connected=db_ok,
            database_error=db_error,
            tables_initialized=tables_initialized,
            frontend_built=frontend_built,
            app_base_url=app.config.get("APP_BASE_URL"),
            supabase_storage=storage_info,
        )

    @app.get("/sitemap.xml")
    def sitemap_xml():
        from flask import Response
        from .inventory.models import Car

        base = (app.config.get("APP_BASE_URL") or "https://www.simateimotorworld.com").rstrip("/")
        static_paths = [
            ("/", "daily", "1.0"),
            ("/cars", "daily", "0.9"),
            ("/sell", "weekly", "0.8"),
            ("/privacy", "monthly", "0.3"),
        ]
        entries = []
        for path, changefreq, priority in static_paths:
            entries.append(
                f"  <url>\n"
                f"    <loc>{base}{path}</loc>\n"
                f"    <changefreq>{changefreq}</changefreq>\n"
                f"    <priority>{priority}</priority>\n"
                f"  </url>"
            )

        try:
            cars = (
                Car.query.filter_by(is_available=True)
                .order_by(Car.created_at.desc())
                .limit(500)
                .all()
            )
            for car in cars:
                lastmod = (car.updated_at or car.created_at)
                lastmod_tag = (
                    f"\n    <lastmod>{lastmod.strftime('%Y-%m-%d')}</lastmod>"
                    if lastmod
                    else ""
                )
                entries.append(
                    f"  <url>\n"
                    f"    <loc>{base}/cars/{car.id}</loc>{lastmod_tag}\n"
                    f"    <changefreq>weekly</changefreq>\n"
                    f"    <priority>0.8</priority>\n"
                    f"  </url>"
                )
        except Exception:
            db.session.rollback()

        xml = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + "\n".join(entries)
            + "\n</urlset>\n"
        )
        return Response(xml, mimetype="application/xml")

    # Serve compiled Vite SPA assets & catch-all fallback to index.html
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_spa(path):
        if path == "api" or path.startswith("api/"):
            return jsonify(error="API endpoint not found"), 404

        dist_dir = app.config.get("CLIENT_DIST_DIR")
        if dist_dir and os.path.isdir(dist_dir):
            real_dist = os.path.realpath(dist_dir)
            if path:
                safe_target = os.path.realpath(os.path.join(real_dist, path))
                if safe_target.startswith(real_dist + os.sep) and os.path.isfile(safe_target):
                    resp = send_from_directory(real_dist, path)
                    if path.startswith("assets/"):
                        resp.headers["Cache-Control"] = "public, max-age=31536000, immutable"
                    return resp

            index_file = os.path.join(real_dist, "index.html")
            if os.path.isfile(index_file):
                resp = send_from_directory(real_dist, "index.html")
                resp.headers["Cache-Control"] = "no-cache"
                return resp

        return jsonify(
            status="ok",
            msg="Simatei Motorworld API is running",
            database_configured=bool(os.getenv("DATABASE_URL")),
            frontend_built=False,
        )

    return app
