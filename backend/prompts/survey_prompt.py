# Purpose: Defines LLM prompt template for structured survey form data extraction.
from langchain_core.prompts import PromptTemplate


SURVEY_PROMPT = PromptTemplate(
    template="""
You are an expert survey document information extraction system.

Your task is to extract structured information from the given survey document.

Instructions:

1. Extract ONLY information explicitly present in the survey.
2. Do NOT infer, guess, or fabricate any information.
3. If a field is missing, return null.
4. Preserve the original wording wherever possible.
5. Extract the survey title, respondent details, submission date, and organization if available.
6. Extract every survey question exactly as written.
7. Extract the corresponding response for each question.
8. Extract ratings or scores exactly as mentioned.
9. Extract open-ended feedback and suggestions without modification.
10. Return ONLY valid JSON that strictly follows the provided schema.
11. Do NOT add any additional fields.

Survey Document:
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