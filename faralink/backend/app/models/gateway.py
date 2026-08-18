import uuid
from datetime import datetime, timezone
from app.extensions import db


def _uuid():
    return str(uuid.uuid4())


class Gateway(db.Model):
    """A physical FRLNK-GW_1.x long-range wireless gateway device."""

    __tablename__ = "gateways"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    tenant_id = db.Column(db.String(36), db.ForeignKey("tenants.id"), nullable=False, index=True)

    code = db.Column(db.String(40), nullable=False)  # e.g. FRLNK-GW_1.1
    label = db.Column(db.String(120), nullable=False)  # e.g. "North Field Gateway"
    firmware_version = db.Column(db.String(20), default="1.0.0")
    status = db.Column(db.String(20), default="offline")  # online | offline | degraded
    last_seen_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    areas = db.relationship("Area", backref="gateway", lazy=True, cascade="all, delete-orphan")

    __table_args__ = (db.UniqueConstraint("tenant_id", "code", name="uq_gateway_code_per_tenant"),)

    def to_dict(self):
        return {
            "id": self.id,
            "code": self.code,
            "label": self.label,
            "firmware_version": self.firmware_version,
            "status": self.status,
            "last_seen_at": self.last_seen_at.isoformat() if self.last_seen_at else None,
            "area_count": len(self.areas),
        }


class Area(db.Model):
    """A monitored field zone (e.g. "Area 1") attached to a gateway."""

    __tablename__ = "areas"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    tenant_id = db.Column(db.String(36), db.ForeignKey("tenants.id"), nullable=False, index=True)
    gateway_id = db.Column(db.String(36), db.ForeignKey("gateways.id"), nullable=False, index=True)

    name = db.Column(db.String(120), nullable=False)  # "Area 1"
    crop_type = db.Column(db.String(80), nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    telemetry_logs = db.relationship(
        "TelemetryLog", backref="area", lazy=True, cascade="all, delete-orphan"
    )
    recommendations = db.relationship(
        "AIRecommendation", backref="area", lazy=True, cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "gateway_id": self.gateway_id,
            "name": self.name,
            "crop_type": self.crop_type,
        }
