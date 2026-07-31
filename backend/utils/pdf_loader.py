# Purpose: Extracts raw text content from PDF documents using pypdf reader.
from pathlib import Path
from pypdf import PdfReader


class PDFLoader:
    """
    Utility class for extracting text from PDF documents.
    """

    @staticmethod
    def extract_text(pdf_path: str) -> str:
        pdf_path = Path(pdf_path)

        if not pdf_path.exists():
            raise FileNotFoundError(
                f"File not found: {pdf_path}"
            )

        reader = PdfReader(str(pdf_path))

        pages = []

        for page in reader.pages:
            page_text = page.extract_text()

            if page_text:
                pages.append(page_text)

        return "\n".join(pages).strip()

    @staticmethod
    def extract_from_file(file):
        """
        Accepts a Flask FileStorage object.
        """

        reader = PdfReader(file.stream)

        pages = []

        for page in reader.pages:
            page_text = page.extract_text()

            if page_text:
                pages.append(page_text)

        return "\n".join(pages).strip()