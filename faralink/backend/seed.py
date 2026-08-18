"""
Seeds a demo tenant with the 5 FRLNK-GW_1.x gateways, one Area 1 per gateway,
and a sample telemetry reading (with generated AI recommendation) so the
frontend has real data to render on first run.

Usage:
    python seed.py
"""
import os
from dotenv import load_dotenv

load_dotenv()

from app import create_app
from app.extensions import db
from app.models import Tenant, User, Gateway, Area, TelemetryLog, AIRecommendation
from app.services import ai_service

DEMO_EMAIL = "demo@faralink.app"
DEMO_PASSWORD = "faralink-demo-2026"

GATEWAY_CODES = [
    "FRLNK-GW_1.1",
    "FRLNK-GW_1.2",
    "FRLNK-GW_1.3",
    "FRLNK-GW_1.4",
    "FRLNK-GW_1.5",
]

SAMPLE_READING = {
    "soil_moisture_pct": 22.0,  # low -> triggers critical/warning insight
    "temperature_c": 36.5,  # high -> triggers warning insight
    "humidity_pct": 48.0,
    "nitrogen_ppm": 35.0,
    "phosphorus_ppm": 22.0,
    "potassium_ppm": 40.0,
}


def run():
    app = create_app(os.environ.get("FLASK_ENV", "development"))
    with app.app_context():
        db.create_all()

        if User.query.filter_by(email=DEMO_EMAIL).first():
            print("Demo data already present. Skipping seed.")
            return

        tenant = Tenant(name="Green Valley Farms", plan="free")
        db.session.add(tenant)
        db.session.flush()

        user = User(tenant_id=tenant.id, email=DEMO_EMAIL, full_name="Demo Farmer")
        user.set_password(DEMO_PASSWORD)
        db.session.add(user)

        for i, code in enumerate(GATEWAY_CODES):
            gateway = Gateway(
                tenant_id=tenant.id,
                code=code,
                label=f"Gateway {i + 1}",
                status="online" if i == 0 else "offline",
            )
            db.session.add(gateway)
            db.session.flush()

            area = Area(tenant_id=tenant.id, gateway_id=gateway.id, name="Area 1", crop_type="Corn")
            db.session.add(area)
            db.session.flush()

            if i == 0:
                log = TelemetryLog(tenant_id=tenant.id, area_id=area.id, **SAMPLE_READING)
                db.session.add(log)
                db.session.flush()

                insight = ai_service.generate_insight(SAMPLE_READING)
                rec = AIRecommendation(
                    tenant_id=tenant.id,
                    area_id=area.id,
                    telemetry_log_id=log.id,
                    severity=insight["severity"],
                    title=insight["title"],
                    diagnosis=insight["diagnosis"],
                    steps=insight["steps"],
                )
                db.session.add(rec)

        db.session.commit()
        print(f"Seeded demo tenant. Login with {DEMO_EMAIL} / {DEMO_PASSWORD}")


if __name__ == "__main__":
    run()
