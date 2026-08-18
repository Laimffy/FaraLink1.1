import os
from flask import Flask, jsonify

from app.config import config_by_name
from app.extensions import db, jwt, cors, limiter
from app.utils.errors import register_error_handlers


def create_app(config_name: str | None = None) -> Flask:
    config_name = config_name or os.environ.get("FLASK_ENV", "development")
    app = Flask(__name__)
    app.config.from_object(config_by_name[config_name])

    # --- Extensions ---
    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )
    limiter.init_app(app)

    # --- Error handling ---
    register_error_handlers(app)

    # --- Blueprints ---
    from app.routes.auth import bp as auth_bp
    from app.routes.gateways import bp as gateways_bp
    from app.routes.telemetry import bp as telemetry_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(gateways_bp)
    app.register_blueprint(telemetry_bp)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "faralink-api"})

    @app.get("/")
    def index():
        return jsonify({"service": "Faralink API", "docs": "/api/health"})

    with app.app_context():
        db.create_all()

    return app
