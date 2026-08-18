import uuid
from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from app.extensions import db


def _uuid():
    return str(uuid.uuid4())


class Tenant(db.Model):
    """A billing/data-isolation boundary. Every farm/organization is a tenant.

    All farm data (gateways, areas, telemetry, recommendations) is scoped to a
    tenant_id, so one customer's field data can never leak into another's
    queries even if a bug omits a WHERE clause on user_id alone.
    """

    __tablename__ = "tenants"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    name = db.Column(db.String(120), nullable=False)
    plan = db.Column(db.String(20), nullable=False, default="free")  # free | pro
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    users = db.relationship("User", backref="tenant", lazy=True)
    gateways = db.relationship("Gateway", backref="tenant", lazy=True)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "plan": self.plan}


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    tenant_id = db.Column(db.String(36), db.ForeignKey("tenants.id"), nullable=False)

    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(120), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="farmer")  # farmer | manager | admin
    consent_given_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def set_password(self, raw_password: str):
        self.password_hash = generate_password_hash(raw_password)

    def check_password(self, raw_password: str) -> bool:
        return check_password_hash(self.password_hash, raw_password)

    def to_dict(self):
        return {
            "id": self.id,
            "tenant_id": self.tenant_id,
            "email": self.email,
            "full_name": self.full_name,
            "role": self.role,
            "plan": self.tenant.plan if self.tenant else "free",
        }
