from flask import Blueprint, jsonify, request

from config import Config
from services.extractor import DocumentExtractor
from services.validator import DocumentValidator
from services.confidence import ConfidenceScorer

from utils.helpers import (
    allowed_file,
    save_uploaded_file,
    remove_file,
)

from utils.pdf_loader import PDFLoader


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
            "message": "Only PDF files are supported."
        }), 400

    file_path = None

    try:
        file_path = save_uploaded_file(
            file,
            Config.UPLOAD_FOLDER
        )

        document_text = PDFLoader.extract_text(file_path)

        extraction_result = extractor.extract(document_text)

        validated_result = DocumentValidator(
            document=document_text,
            extracted_data=extraction_result["data"]
        ).validate()

        confidence = ConfidenceScorer(
            validated_result
        ).calculate()

        return jsonify({
            "success": True,
            "document_type": extraction_result["document_type"],
            "confidence": confidence,
            "data": extraction_result["data"],
            "validated_data": validated_result
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if file_path:
            remove_file(file_path)