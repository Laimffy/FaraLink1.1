import uuid
from datetime import datetime, timezone
from app.extensions import db


def _uuid():
    return str(uuid.uuid4())


class TelemetryLog(db.Model):
    """A single sensor reading snapshot ingested from a gateway for an area."""

    __tablename__ = "telemetry_logs"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    tenant_id = db.Column(db.String(36), db.ForeignKey("tenants.id"), nullable=False, index=True)
    area_id = db.Column(db.String(36), db.ForeignKey("areas.id"), nullable=False, index=True)

    soil_moisture_pct = db.Column(db.Float, nullable=False)  # 0-100
    temperature_c = db.Column(db.Float, nullable=False)
    humidity_pct = db.Column(db.Float, nullable=False)  # 0-100

    nitrogen_ppm = db.Column(db.Float, nullable=False)
    phosphorus_ppm = db.Column(db.Float, nullable=False)
    potassium_ppm = db.Column(db.Float, nullable=False)

    recorded_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    def to_dict(self):
        return {
            "id": self.id,
            "area_id": self.area_id,
            "soil_moisture_pct": self.soil_moisture_pct,
            "temperature_c": self.temperature_c,
            "humidity_pct": self.humidity_pct,
            "npk": {
                "nitrogen_ppm": self.nitrogen_ppm,
                "phosphorus_ppm": self.phosphorus_ppm,
                "potassium_ppm": self.potassium_ppm,
            },
            "recorded_at": self.recorded_at.isoformat(),
        }
