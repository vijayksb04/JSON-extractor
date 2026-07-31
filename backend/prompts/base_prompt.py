# Purpose: Provides base prompt template for zero-shot LLM document extraction.
from langchain_core.prompts import PromptTemplate


BASE_PROMPT = PromptTemplate(
    template="""
You are an expert document information extraction system.

Your task is to extract structured information from the given document while strictly following the provided JSON schema.

Rules:

1. Extract ONLY information explicitly present in the document.
2. Do NOT infer, guess, or hallucinate any value.
3. If a field is missing, return null.
4. Preserve the original wording whenever possible.
5. Do not modify dates, numbers, names, or addresses.
6. Return lists only when the schema expects a list.
7. Do not include any extra fields outside the schema.
8. Return ONLY valid JSON.
9. Ensure the JSON strictly follows the provided schema.

Document:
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