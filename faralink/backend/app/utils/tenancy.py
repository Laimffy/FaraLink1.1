from flask_jwt_extended import get_jwt_identity
from app.models import User
from app.utils.errors import APIError


def current_user() -> User:
    user = User.query.get(get_jwt_identity())
    if not user:
        raise APIError("User not found or session invalid.", 401)
    return user


def current_tenant_id() -> str:
    return current_user().tenant_id


def scoped_or_404(model, record_id: str, tenant_id: str):
    """Fetch a record by id, scoped to tenant_id, or raise 404.

    Using tenant_id in the query itself (not just checking after fetch) means a
    user can never even confirm another tenant's record exists via ID guessing.
    """
    record = model.query.filter_by(id=record_id, tenant_id=tenant_id).first()
    if not record:
        raise APIError(f"{model.__name__} not found.", 404)
    return record
