# Purpose: Extracts text from files (PDF, TXT) and determines when visual Gemini vision processing is required.
from pathlib import Path

from config import Config
from utils.pdf_loader import PDFLoader


class DocumentLoader:
    """Creates text evidence while retaining the original PDF/JPEG for Gemini vision."""

    TEXT_EXTENSIONS = {".txt"}
    VISUAL_EXTENSIONS = {".pdf", ".jpg", ".jpeg"}

    @classmethod
    def extract_text(cls, file_path: str) -> str:
        path = Path(file_path)
        suffix = path.suffix.lower()
        if suffix == ".pdf":
            return PDFLoader.extract_text(file_path)
        if suffix == ".txt":
            # utf-8-sig handles pasted text files created by Windows tools.
            return path.read_text(encoding="utf-8-sig", errors="replace").strip()
        if suffix in {".jpg", ".jpeg"}:
            return ""
        raise ValueError("Supported formats are PDF, TXT, JPG, and JPEG.")

    @classmethod
    def should_send_to_gemini(cls, file_path: str, extracted_text: str) -> bool:
        """Use vision for JPEGs and scanned/sparse PDFs, not text-native PDFs."""
        suffix = Path(file_path).suffix.lower()
        if suffix in {".jpg", ".jpeg"}:
            return True
        if suffix == ".pdf":
            return len(extracted_text.strip()) < Config.MIN_PDF_TEXT_CHARS
        return False
