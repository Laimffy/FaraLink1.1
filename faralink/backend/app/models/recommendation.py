import uuid
from datetime import datetime, timezone
from app.extensions import db


def _uuid():
    return str(uuid.uuid4())


class AIRecommendation(db.Model):
    """A generated 'Faralink Update' diagnosis + mitigation plan for an area."""

    __tablename__ = "ai_recommendations"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    tenant_id = db.Column(db.String(36), db.ForeignKey("tenants.id"), nullable=False, index=True)
    area_id = db.Column(db.String(36), db.ForeignKey("areas.id"), nullable=False, index=True)
    telemetry_log_id = db.Column(db.String(36), db.ForeignKey("telemetry_logs.id"), nullable=True)

    severity = db.Column(db.String(20), nullable=False, default="info")  # info | warning | critical
    title = db.Column(db.String(160), nullable=False)
    diagnosis = db.Column(db.Text, nullable=False)
    # JSON-serialized list of structured steps: [{"label": ..., "detail": ...}, ...]
    steps = db.Column(db.JSON, nullable=False, default=list)
    acknowledged = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "area_id": self.area_id,
            "severity": self.severity,
            "title": self.title,
            "diagnosis": self.diagnosis,
            "steps": self.steps,
            "acknowledged": self.acknowledged,
            "created_at": self.created_at.isoformat(),
        }
