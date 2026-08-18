from flask import jsonify
from werkzeug.exceptions import HTTPException


class APIError(Exception):
    """Raise this anywhere in the app for a controlled, standardized JSON error."""

    def __init__(self, message: str, status_code: int = 400, payload: dict | None = None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.payload = payload or {}

    def to_dict(self):
        body = {"error": {"message": self.message, "status": self.status_code}}
        body["error"].update(self.payload)
        return body


def register_error_handlers(app):
    @app.errorhandler(APIError)
    def handle_api_error(err: APIError):
        response = jsonify(err.to_dict())
        response.status_code = err.status_code
        return response

    @app.errorhandler(HTTPException)
    def handle_http_error(err: HTTPException):
        response = jsonify(
            {"error": {"message": err.description, "status": err.code, "name": err.name}}
        )
        response.status_code = err.code or 500
        return response

    @app.errorhandler(Exception)
    def handle_unexpected_error(err: Exception):
        app.logger.exception("Unhandled exception")
        response = jsonify(
            {"error": {"message": "An unexpected error occurred.", "status": 500}}
        )
        response.status_code = 500
        return response

    @app.errorhandler(404)
    def handle_not_found(err):
        response = jsonify({"error": {"message": "Resource not found.", "status": 404}})
        response.status_code = 404
        return response
