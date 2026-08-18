import bleach
from app.utils.errors import APIError

# SQL injection is primarily mitigated by always using SQLAlchemy's ORM / parameterized
# queries (never raw string-interpolated SQL) throughout the routes layer. These helpers
# handle the input-hygiene side: stripping markup and bounding numeric ranges so bad
# telemetry payloads can't corrupt the dashboard or be used as an XSS vector downstream.


def clean_text(value: str, max_length: int = 255) -> str:
    if value is None:
        return ""
    if not isinstance(value, str):
        raise APIError("Expected a text value.", 400)
    stripped = bleach.clean(value, tags=[], attributes={}, strip=True).strip()
    if len(stripped) > max_length:
        raise APIError(f"Value exceeds max length of {max_length}.", 400)
    return stripped


def clean_float(value, field_name: str, min_value: float = None, max_value: float = None) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        raise APIError(f"'{field_name}' must be a number.", 400)
    if min_value is not None and number < min_value:
        raise APIError(f"'{field_name}' must be >= {min_value}.", 400)
    if max_value is not None and number > max_value:
        raise APIError(f"'{field_name}' must be <= {max_value}.", 400)
    return number


def require_fields(payload: dict, fields: list[str]):
    if not isinstance(payload, dict):
        raise APIError("Request body must be a JSON object.", 400)
    missing = [f for f in fields if f not in payload]
    if missing:
        raise APIError(f"Missing required fields: {', '.join(missing)}.", 422)
