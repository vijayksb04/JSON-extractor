# Purpose: Defines main API blueprint and health check endpoints.
from flask import Blueprint, jsonify

from api.upload import upload_bp


api_bp = Blueprint("api", __name__)


@api_bp.route("/", methods=["GET"])
def home():
    return jsonify({
        "success": True,
        "message": "Structured Extraction API is running."
    })


@api_bp.route("/health", methods=["GET"])
def health():
    return jsonify({
        "success": True,
        "status": "healthy"
    })


# Register upload routes
api_bp.register_blueprint(upload_bp)