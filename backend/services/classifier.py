from langchain_core.prompts import PromptTemplate

from services.llm import get_llm


class DocumentClassifier:
    """
    Classifies a document into one of the supported document types.
    """

    SUPPORTED_DOCUMENT_TYPES = [
        "resume",
        "invoice",
        "medical_record",
        "survey",
        "purchase_order",
    ]

    def __init__(self):
        self.llm = get_llm()

        self.prompt = PromptTemplate(
            template="""
You are an expert document classifier.

Classify the following document into exactly ONE of these categories:

- resume
- invoice
- medical_record
- survey
- purchase_order

Rules:

1. Return ONLY one category.
2. Do not explain your answer.
3. Do not return JSON.
4. Do not return markdown.
5. If uncertain, return the closest matching category.

Document:
-----------------------
{document}
-----------------------
""",
            input_variables=["document"],
        )

        self.chain = self.prompt | self.llm

    def classify(self, document: str) -> str:
        response = self.chain.invoke({
            "document": document
        })

        prediction = response.content.strip().lower()

        prediction = (
            prediction.replace("`", "")
            .replace('"', "")
            .replace("'", "")
        )

        prediction = prediction.split("\n")[0].strip()

        if prediction not in self.SUPPORTED_DOCUMENT_TYPES:
            raise ValueError(
                f"Unsupported document type predicted: {prediction}"
            )

        return prediction