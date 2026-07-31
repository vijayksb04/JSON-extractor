# Purpose: Orchestrates document classification, schema selection, and document parsing.
from services.classifier import DocumentClassifier
from services.parser import DocumentParser
from exceptions import ExtractionError

from schemas.invoice import Invoice
from schemas.receipt import Receipt

from prompts.invoice_prompt import INVOICE_PROMPT
from prompts.receipt_prompt import RECEIPT_PROMPT


DOCUMENT_REGISTRY = {
    "invoice": {
        "schema": Invoice,
        "prompt": INVOICE_PROMPT,
    },
    "receipt": {
        "schema": Receipt,
        "prompt": RECEIPT_PROMPT,
    },
}


class DocumentExtractor:
    """
    Complete extraction pipeline:
    1. Classify document
    2. Load corresponding schema & prompt
    3. Parse document into structured JSON
    """

    def __init__(self):
        self.classifier = DocumentClassifier()

    def extract(self, document: str, file_path: str | None = None, document_type: str | None = None):
        file_part = self.classifier.llm.prepare_file_part(file_path) if file_path else None
        try:
            document_type = document_type or self.classifier.classify(
                document, file_path=file_path, file_part=file_part
            )
        except ValueError:
            # An unsupported label is a client/input error, not a model parse failure.
            raise
        except Exception as exc:
            raise ExtractionError(f"Failed to classify document: {exc}") from exc

        if document_type not in DOCUMENT_REGISTRY:
            raise ValueError(
                f"Unsupported document type: {document_type}"
            )

        schema = DOCUMENT_REGISTRY[document_type]["schema"]
        prompt = DOCUMENT_REGISTRY[document_type]["prompt"]

        parser = DocumentParser(
            schema=schema,
            prompt=prompt
        )

        try:
            parsed_document = parser.parse(document, file_path=file_path, file_part=file_part)
        except Exception as exc:
            raise ExtractionError(f"Failed to parse {document_type}: {exc}") from exc

        return {
            "document_type": document_type,
            "data": parsed_document.model_dump(mode="json")
        }
