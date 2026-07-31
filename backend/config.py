# Purpose: Centralizes application environment variables and configuration settings for Flask and Gemini.
import os
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)


class Config:
    # Flask
    SECRET_KEY = os.getenv("SECRET_KEY", "structured-extraction-secret")

    # Gemini
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    # File Uploads
    UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "uploads")
    MAX_CONTENT_LENGTH = 20 * 1024 * 1024  # 20 MB

    # Supported file types
    ALLOWED_EXTENSIONS = {"pdf", "txt", "jpg", "jpeg"}

    # Confidence Threshold
    CONFIDENCE_THRESHOLD = float(
        os.getenv("CONFIDENCE_THRESHOLD", 0.85)
    )

    TEMPERATURE = float(
        os.getenv("TEMPERATURE", 0.0)
    )
    MAX_OUTPUT_TOKENS = int(os.getenv("MAX_OUTPUT_TOKENS", 8192))
    # PDFs below this amount of extracted text are treated as scanned/visual.
    MIN_PDF_TEXT_CHARS = int(os.getenv("MIN_PDF_TEXT_CHARS", 100))
