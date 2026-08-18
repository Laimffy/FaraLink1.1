"""
Faralink AI Service Layer
==========================
Abstracts the "AI agronomist" logic away from the routes layer. Given a
telemetry reading, this module diagnoses environmental risk and returns a
structured mitigation plan matching the "Faralink Update" modal in the UI.

This ships with a deterministic rule-engine implementation so the product is
fully functional offline / without any external API key. `generate_insight`
is the single entry point routes should call — swapping in a hosted LLM
later (e.g. calling the Anthropic API for richer natural-language diagnosis)
only requires changing the body of that function, not any caller.
"""

from dataclasses import dataclass, field
from typing import Optional

# Thresholds tuned for general row-crop agriculture. In production these
# would be per-crop-type and configurable per tenant.
THRESHOLDS = {
    "soil_moisture_pct": {"low": 30, "high": 75},
    "temperature_c": {"low": 10, "high": 34},
    "humidity_pct": {"low": 30, "high": 85},
    "nitrogen_ppm": {"low": 20, "high": 80},
    "phosphorus_ppm": {"low": 10, "high": 50},
    "potassium_ppm": {"low": 15, "high": 60},
}


@dataclass
class Insight:
    severity: str  # info | warning | critical
    title: str
    diagnosis: str
    steps: list = field(default_factory=list)


def _step(label: str, detail: str) -> dict:
    return {"label": label, "detail": detail}


def _evaluate_soil_moisture(value: float) -> Optional[Insight]:
    t = THRESHOLDS["soil_moisture_pct"]
    if value < t["low"]:
        deficit = t["low"] - value
        return Insight(
            severity="critical" if value < t["low"] * 0.5 else "warning",
            title="Low Soil Moisture Detected",
            diagnosis=(
                f"Soil moisture is at {value:.0f}%, {deficit:.0f} points below the "
                f"healthy minimum of {t['low']}%. Root uptake is likely restricted."
            ),
            steps=[
                _step(
                    "Irrigate now",
                    "Run drip or sprinkler irrigation for 20-30 minutes, targeting the root zone.",
                ),
                _step(
                    "Target depth",
                    "Water to a soil depth of 15-20cm; check with a probe or trowel after watering.",
                ),
                _step(
                    "Use recycled water if available",
                    "Greywater or harvested rainwater is suitable for this cycle to reduce cost.",
                ),
                _step(
                    "Re-check in 6 hours",
                    "Confirm moisture has climbed back above 40% before the next scheduled cycle.",
                ),
            ],
        )
    if value > t["high"]:
        return Insight(
            severity="warning",
            title="Soil Moisture Excess",
            diagnosis=(
                f"Soil moisture is at {value:.0f}%, above the {t['high']}% ceiling. "
                "Risk of root rot and nutrient leaching."
            ),
            steps=[
                _step("Pause irrigation", "Suspend scheduled watering for this area for 24 hours."),
                _step("Check drainage", "Inspect furrows/drains for blockages causing pooling."),
            ],
        )
    return None


def _evaluate_temperature(value: float) -> Optional[Insight]:
    t = THRESHOLDS["temperature_c"]
    if value > t["high"]:
        return Insight(
            severity="critical" if value > t["high"] + 5 else "warning",
            title="High Temperature Alert",
            diagnosis=(
                f"Field temperature is {value:.1f}°C, above the {t['high']}°C safe threshold "
                "for sustained crop stress."
            ),
            steps=[
                _step("Increase irrigation frequency", "Shift to short, frequent cycles to cool the root zone."),
                _step("Deploy shade cloth", "If available, install 30-40% shade cloth during peak hours (11am-3pm)."),
                _step("Delay fertilizer application", "Avoid applying nitrogen-based fertilizer until temperatures drop."),
            ],
        )
    if value < t["low"]:
        return Insight(
            severity="warning",
            title="Low Temperature Alert",
            diagnosis=f"Field temperature is {value:.1f}°C, below the {t['low']}°C threshold. Frost risk for sensitive crops.",
            steps=[
                _step("Deploy frost protection", "Use row covers or wind machines if frost is forecast overnight."),
                _step("Delay planting/transplanting", "Hold off on new seedlings until temperatures stabilize."),
            ],
        )
    return None


def _evaluate_humidity(value: float) -> Optional[Insight]:
    t = THRESHOLDS["humidity_pct"]
    if value > t["high"]:
        return Insight(
            severity="warning",
            title="High Humidity - Disease Risk",
            diagnosis=f"Humidity is {value:.0f}%, above {t['high']}%. Elevated risk of fungal disease.",
            steps=[
                _step("Improve airflow", "Increase plant spacing or prune canopy to improve air circulation."),
                _step("Scout for fungal signs", "Inspect leaves for early blight or mildew within 24 hours."),
            ],
        )
    if value < t["low"]:
        return Insight(
            severity="warning",
            title="Low Humidity - Vapor Deficit",
            diagnosis=f"Humidity is {value:.0f}%, below {t['low']}%. High vapor pressure deficit may stress crops.",
            steps=[
                _step("Increase misting/irrigation", "Add a light misting cycle mid-day to reduce vapor stress."),
            ],
        )
    return None


def _evaluate_npk(n: float, p: float, k: float) -> Optional[Insight]:
    deficient = []
    for label, value, key in (("Nitrogen", n, "nitrogen_ppm"), ("Phosphorus", p, "phosphorus_ppm"), ("Potassium", k, "potassium_ppm")):
        low = THRESHOLDS[key]["low"]
        if value < low:
            deficient.append((label, value, low))

    if not deficient:
        return None

    names = ", ".join(f"{label} ({value:.0f}ppm, target ≥{low}ppm)" for label, value, low in deficient)
    return Insight(
        severity="warning",
        title="Soil Nutrient Deficiency",
        diagnosis=f"Deficiency detected in: {names}.",
        steps=[
            _step(
                f"Apply {label.lower()} amendment",
                f"Top-dress with a {label.lower()}-rich fertilizer at the recommended field rate.",
            )
            for label, _, _ in deficient
        ]
        + [_step("Re-test in 7 days", "Take a follow-up soil sample to confirm levels have recovered.")],
    )


def generate_insight(reading: dict) -> dict:
    """
    Given a telemetry reading dict with keys:
      soil_moisture_pct, temperature_c, humidity_pct,
      nitrogen_ppm, phosphorus_ppm, potassium_ppm
    Returns the single highest-severity Insight as a dict, or a healthy/info
    insight if nothing is out of range.
    """
    candidates = [
        _evaluate_soil_moisture(reading["soil_moisture_pct"]),
        _evaluate_temperature(reading["temperature_c"]),
        _evaluate_humidity(reading["humidity_pct"]),
        _evaluate_npk(reading["nitrogen_ppm"], reading["phosphorus_ppm"], reading["potassium_ppm"]),
    ]
    candidates = [c for c in candidates if c is not None]

    if not candidates:
        healthy = Insight(
            severity="info",
            title="Conditions Nominal",
            diagnosis="All monitored parameters are within healthy range for this area.",
            steps=[_step("No action needed", "Continue standard monitoring cadence.")],
        )
        return healthy.__dict__

    severity_rank = {"critical": 3, "warning": 2, "info": 1}
    top = max(candidates, key=lambda c: severity_rank.get(c.severity, 0))
    return top.__dict__
