# Purpose: Defines document upload API endpoint for document processing, validation, and scoring.
from flask import Blueprint, jsonify, request

from config import Config
from services.extractor import DocumentExtractor
from services.validator import DocumentValidator
from services.confidence import ConfidenceScorer
from exceptions import ExtractionError

from utils.helpers import (
    allowed_file,
    save_uploaded_file,
    remove_file,
)

from utils.document_loader import DocumentLoader


upload_bp = Blueprint("upload", __name__)

extractor = DocumentExtractor()


@upload_bp.route("/upload", methods=["POST"])
def upload_document():
    if "file" not in request.files:
        return jsonify({
            "success": False,
            "message": "No file uploaded."
        }), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({
            "success": False,
            "message": "No file selected."
        }), 400

    if not allowed_file(file.filename):
        return jsonify({
            "success": False,
            "message": "Only PDF, TXT, JPG, and JPEG files are supported."
        }), 400

    file_path = None

    try:
        file_path = save_uploaded_file(
            file,
            Config.UPLOAD_FOLDER
        )

        document_text = DocumentLoader.extract_text(file_path)
        visual_file_path = (
            file_path
            if DocumentLoader.should_send_to_gemini(file_path, document_text)
            else None
        )

        document_type = request.form.get("document_type") or request.args.get("document_type")
        if document_type:
            document_type = document_type.strip().lower()

        extraction_result = extractor.extract(
            document_text,
            file_path=visual_file_path,
            document_type=document_type or None,
        )

        validated_result = DocumentValidator(
            document=document_text,
            extracted_data=extraction_result["data"]
        ).validate()

        confidence = ConfidenceScorer(validated_result).calculate()

        return jsonify({
            "success": True,
            "document_type": extraction_result["document_type"],
            "confidence": confidence,
            "data": extraction_result["data"],
            "validated_data": validated_result
        })

    except ValueError as e:
        return jsonify({
            "success": False,
            "error": "unsupported_document_type",
            "message": str(e)
        }), 400

    except ExtractionError as e:
        return jsonify({
            "success": False,
            "error": "extraction_failed",
            "message": str(e)
        }), 422

    except Exception as e:
        return jsonify({
            "success": False,
            "error": "internal_error",
            "message": str(e)
        }), 500

    finally:
        if file_path:
            remove_file(file_path)
