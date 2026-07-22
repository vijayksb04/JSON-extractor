from services.classifier import DocumentClassifier
from services.parser import DocumentParser

from schemas.resume import Resume
from schemas.invoice import Invoice
from schemas.medical import MedicalRecord
from schemas.survey import Survey
from schemas.purchase_order import PurchaseOrder

from prompts.resume_prompt import RESUME_PROMPT
from prompts.invoice_prompt import INVOICE_PROMPT
from prompts.medical_prompt import MEDICAL_PROMPT
from prompts.survey_prompt import SURVEY_PROMPT
from prompts.purchase_order_prompt import PURCHASE_ORDER_PROMPT


DOCUMENT_REGISTRY = {
    "resume": {
        "schema": Resume,
        "prompt": RESUME_PROMPT,
    },
    "invoice": {
        "schema": Invoice,
        "prompt": INVOICE_PROMPT,
    },
    "medical_record": {
        "schema": MedicalRecord,
        "prompt": MEDICAL_PROMPT,
    },
    "survey": {
        "schema": Survey,
        "prompt": SURVEY_PROMPT,
    },
    "purchase_order": {
        "schema": PurchaseOrder,
        "prompt": PURCHASE_ORDER_PROMPT,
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

    def extract(self, document: str):
        document_type = self.classifier.classify(document)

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

        parsed_document = parser.parse(document)

        return {
            "document_type": document_type,
            "data": parsed_document.model_dump()
        }