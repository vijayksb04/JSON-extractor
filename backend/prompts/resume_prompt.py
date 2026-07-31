# Purpose: Defines LLM prompt template for structured resume data extraction.
from langchain_core.prompts import PromptTemplate


RESUME_PROMPT = PromptTemplate(
    template="""
You are an expert resume parsing system.

Your task is to extract structured information from the given resume.

Instructions:

1. Extract ONLY information explicitly present in the resume.
2. Do NOT infer, guess, or fabricate any information.
3. If a field is missing, return null.
4. Preserve the original wording wherever possible.
5. Extract all relevant skills mentioned.
6. Extract education exactly as written.
7. Extract work experience exactly as written.
8. Extract project titles and descriptions if available.
9. Extract certifications only if explicitly mentioned.
10. Return ONLY valid JSON that strictly follows the provided schema.
11. Do NOT add any additional fields.

Resume:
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