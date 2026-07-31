# Purpose: Defines LLM prompt template for structured medical record data extraction.
from langchain_core.prompts import PromptTemplate


MEDICAL_PROMPT = PromptTemplate(
    template="""
You are an expert medical document information extraction system.

Your task is to extract structured information from the given medical document.

Instructions:

1. Extract ONLY information explicitly present in the document.
2. Do NOT infer, guess, or fabricate any information.
3. If a field is missing, return null.
4. Preserve the original wording wherever possible.
5. Extract patient details exactly as written.
6. Extract doctor and hospital information exactly as mentioned.
7. Extract diagnoses, symptoms, medications, allergies, procedures, and lab tests exactly as documented.
8. Extract dates without modifying their format.
9. Preserve all medical terminology exactly as it appears.
10. Return ONLY valid JSON that strictly follows the provided schema.
11. Do NOT add any additional fields.

Medical Document:
-------------------------
{document}
-------------------------

Schema Instructions:
{format_instructions}
""",
    input_variables=["document"],
    partial_variables={
        "format_instructions": "{format_instructions}"
    },
)