from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    jwt_required,
    get_jwt_identity,
)
from email_validator import validate_email, EmailNotValidError

from app.extensions import db, limiter
from app.models import User, Tenant
from app.utils.errors import APIError
from app.utils.sanitize import clean_text, require_fields

bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@bp.post("/register")
@limiter.limit("10 per hour")
def register():
    payload = request.get_json(silent=True) or {}
    require_fields(payload, ["email", "password", "full_name", "farm_name"])

    email = clean_text(payload["email"], 255).lower()
    try:
        validate_email(email)
    except EmailNotValidError:
        raise APIError("Invalid email address.", 422)

    if len(payload["password"]) < 8:
        raise APIError("Password must be at least 8 characters.", 422)

    if User.query.filter_by(email=email).first():
        raise APIError("An account with this email already exists.", 409)

    full_name = clean_text(payload["full_name"], 120)
    farm_name = clean_text(payload["farm_name"], 120)

    tenant = Tenant(name=farm_name)
    db.session.add(tenant)
    db.session.flush()  # get tenant.id before creating user

    user = User(tenant_id=tenant.id, email=email, full_name=full_name)
    user.set_password(payload["password"])
    db.session.add(user)
    db.session.commit()

    access_token = create_access_token(identity=user.id)
    refresh_token = create_refresh_token(identity=user.id)
    return jsonify(
        {"user": user.to_dict(), "access_token": access_token, "refresh_token": refresh_token}
    ), 201


@bp.post("/login")
@limiter.limit("20 per hour")
def login():
    payload = request.get_json(silent=True) or {}
    require_fields(payload, ["email", "password"])
    email = clean_text(payload["email"], 255).lower()

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(payload["password"]):
        raise APIError("Invalid email or password.", 401)

    access_token = create_access_token(identity=user.id)
    refresh_token = create_refresh_token(identity=user.id)
    return jsonify(
        {"user": user.to_dict(), "access_token": access_token, "refresh_token": refresh_token}
    )


@bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    return jsonify({"access_token": create_access_token(identity=identity)})


@bp.get("/me")
@jwt_required()
def me():
    user = User.query.get(get_jwt_identity())
    if not user:
        raise APIError("User not found.", 404)
    return jsonify(user.to_dict())


@bp.post("/consent")
@jwt_required()
def give_consent():
    """Records GDPR-style consent acceptance timestamp for the logged-in user."""
    user = User.query.get(get_jwt_identity())
    if not user:
        raise APIError("User not found.", 404)
    user.consent_given_at = datetime.now(timezone.utc)
    db.session.commit()
    return jsonify({"consent_given_at": user.consent_given_at.isoformat()})
