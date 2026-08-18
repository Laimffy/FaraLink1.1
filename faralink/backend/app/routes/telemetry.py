from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from app.extensions import db, limiter
from app.models import Area, TelemetryLog, AIRecommendation
from app.services import ai_service
from app.utils.errors import APIError
from app.utils.sanitize import clean_float, require_fields
from app.utils.tenancy import current_tenant_id, scoped_or_404

bp = Blueprint("telemetry", __name__, url_prefix="/api")


@bp.post("/areas/<area_id>/telemetry")
@jwt_required()
@limiter.limit("120 per minute")  # generous limit: gateways may push frequently
def ingest_telemetry(area_id):
    """
    IoT ingestion endpoint. A FRLNK-GW_1.x gateway (or its edge relay) posts a
    telemetry snapshot here for a given field area. This also triggers the AI
    service layer synchronously so the dashboard has an immediate 'Faralink
    Update' insight to show alongside the raw numbers.
    """
    tenant_id = current_tenant_id()
    area = scoped_or_404(Area, area_id, tenant_id)

    payload = request.get_json(silent=True) or {}
    require_fields(
        payload,
        [
            "soil_moisture_pct",
            "temperature_c",
            "humidity_pct",
            "nitrogen_ppm",
            "phosphorus_ppm",
            "potassium_ppm",
        ],
    )

    reading = {
        "soil_moisture_pct": clean_float(payload["soil_moisture_pct"], "soil_moisture_pct", 0, 100),
        "temperature_c": clean_float(payload["temperature_c"], "temperature_c", -40, 70),
        "humidity_pct": clean_float(payload["humidity_pct"], "humidity_pct", 0, 100),
        "nitrogen_ppm": clean_float(payload["nitrogen_ppm"], "nitrogen_ppm", 0, 500),
        "phosphorus_ppm": clean_float(payload["phosphorus_ppm"], "phosphorus_ppm", 0, 500),
        "potassium_ppm": clean_float(payload["potassium_ppm"], "potassium_ppm", 0, 500),
    }

    log = TelemetryLog(tenant_id=tenant_id, area_id=area.id, **reading)
    db.session.add(log)
    db.session.flush()

    insight = ai_service.generate_insight(reading)
    recommendation = AIRecommendation(
        tenant_id=tenant_id,
        area_id=area.id,
        telemetry_log_id=log.id,
        severity=insight["severity"],
        title=insight["title"],
        diagnosis=insight["diagnosis"],
        steps=insight["steps"],
    )
    db.session.add(recommendation)
    db.session.commit()

    return jsonify({"telemetry": log.to_dict(), "recommendation": recommendation.to_dict()}), 201


@bp.get("/areas/<area_id>/telemetry/latest")
@jwt_required()
def latest_telemetry(area_id):
    tenant_id = current_tenant_id()
    area = scoped_or_404(Area, area_id, tenant_id)

    log = (
        TelemetryLog.query.filter_by(tenant_id=tenant_id, area_id=area.id)
        .order_by(TelemetryLog.recorded_at.desc())
        .first()
    )
    if not log:
        raise APIError("No telemetry recorded for this area yet.", 404)

    recommendation = (
        AIRecommendation.query.filter_by(tenant_id=tenant_id, area_id=area.id)
        .order_by(AIRecommendation.created_at.desc())
        .first()
    )

    return jsonify(
        {
            "telemetry": log.to_dict(),
            "recommendation": recommendation.to_dict() if recommendation else None,
        }
    )


@bp.get("/areas/<area_id>/telemetry/history")
@jwt_required()
def telemetry_history(area_id):
    tenant_id = current_tenant_id()
    area = scoped_or_404(Area, area_id, tenant_id)
    limit = min(int(request.args.get("limit", 50)), 500)

    logs = (
        TelemetryLog.query.filter_by(tenant_id=tenant_id, area_id=area.id)
        .order_by(TelemetryLog.recorded_at.desc())
        .limit(limit)
        .all()
    )
    return jsonify([l.to_dict() for l in logs])


@bp.post("/areas/<area_id>/recommendations/<recommendation_id>/acknowledge")
@jwt_required()
def acknowledge_recommendation(area_id, recommendation_id):
    tenant_id = current_tenant_id()
    scoped_or_404(Area, area_id, tenant_id)
    rec = AIRecommendation.query.filter_by(
        id=recommendation_id, tenant_id=tenant_id, area_id=area_id
    ).first()
    if not rec:
        raise APIError("Recommendation not found.", 404)
    rec.acknowledged = True
    db.session.commit()
    return jsonify(rec.to_dict())
