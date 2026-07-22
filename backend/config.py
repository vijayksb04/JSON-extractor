import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    # Flask
    SECRET_KEY = os.getenv("SECRET_KEY", "structured-extraction-secret")

    # Hugging Face
    HUGGINGFACEHUB_API_TOKEN = os.getenv("HUGGINGFACEHUB_API_TOKEN")
    MODEL_REPO = os.getenv(
        "MODEL_REPO",
        "deepseek-ai/DeepSeek-V3"
    )

    # File Uploads
    UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "uploads")
    MAX_CONTENT_LENGTH = 20 * 1024 * 1024  # 20 MB

    # Supported file types
    ALLOWED_EXTENSIONS = {
        "pdf"
    }

    # Confidence Threshold
    CONFIDENCE_THRESHOLD = float(
        os.getenv("CONFIDENCE_THRESHOLD", 0.85)
    )

    # LLM Parameters
    MAX_NEW_TOKENS = int(
        os.getenv("MAX_NEW_TOKENS", 2048)
    )

    TEMPERATURE = float(
        os.getenv("TEMPERATURE", 0.0)
    )

    TOP_P = float(
        os.getenv("TOP_P", 0.95)
    )

    REPETITION_PENALTY = float(
        os.getenv("REPETITION_PENALTY", 1.05)
    )