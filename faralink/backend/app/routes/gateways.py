from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from app.extensions import db, limiter
from app.models import Gateway, Area
from app.utils.errors import APIError
from app.utils.sanitize import clean_text, require_fields
from app.utils.tenancy import current_tenant_id, current_user, scoped_or_404

bp = Blueprint("gateways", __name__, url_prefix="/api/gateways")


@bp.get("")
@jwt_required()
def list_gateways():
    tenant_id = current_tenant_id()
    gateways = Gateway.query.filter_by(tenant_id=tenant_id).order_by(Gateway.code).all()
    return jsonify([g.to_dict() for g in gateways])


@bp.post("")
@jwt_required()
@limiter.limit("30 per hour")
def create_gateway():
    user = current_user()
    payload = request.get_json(silent=True) or {}
    require_fields(payload, ["code", "label"])

    # Freemium gate: free tier is capped to a single gateway.
    existing_count = Gateway.query.filter_by(tenant_id=user.tenant_id).count()
    if user.tenant.plan == "free" and existing_count >= 1:
        raise APIError(
            "Free tier is limited to 1 gateway. Upgrade to Faralink Cloud for multi-gateway management.",
            402,
            {"upgrade_required": True},
        )

    code = clean_text(payload["code"], 40)
    label = clean_text(payload["label"], 120)

    if Gateway.query.filter_by(tenant_id=user.tenant_id, code=code).first():
        raise APIError("A gateway with this code is already registered.", 409)

    gateway = Gateway(tenant_id=user.tenant_id, code=code, label=label)
    db.session.add(gateway)
    db.session.commit()
    return jsonify(gateway.to_dict()), 201


@bp.get("/<gateway_id>")
@jwt_required()
def get_gateway(gateway_id):
    gateway = scoped_or_404(Gateway, gateway_id, current_tenant_id())
    data = gateway.to_dict()
    data["areas"] = [a.to_dict() for a in gateway.areas]
    return jsonify(data)


@bp.post("/<gateway_id>/areas")
@jwt_required()
def create_area(gateway_id):
    tenant_id = current_tenant_id()
    gateway = scoped_or_404(Gateway, gateway_id, tenant_id)
    payload = request.get_json(silent=True) or {}
    require_fields(payload, ["name"])

    area = Area(
        tenant_id=tenant_id,
        gateway_id=gateway.id,
        name=clean_text(payload["name"], 120),
        crop_type=clean_text(payload.get("crop_type", ""), 80) or None,
    )
    db.session.add(area)
    db.session.commit()
    return jsonify(area.to_dict()), 201
