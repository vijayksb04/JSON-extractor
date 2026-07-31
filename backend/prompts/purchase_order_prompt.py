# Purpose: Defines LLM prompt template for structured purchase order data extraction.
from langchain_core.prompts import PromptTemplate


PURCHASE_ORDER_PROMPT = PromptTemplate(
    template="""
You are an expert purchase order information extraction system.

Your task is to extract structured information from the given purchase order document.

Instructions:

1. Extract ONLY information explicitly present in the purchase order.
2. Do NOT infer, guess, or fabricate any information.
3. If a field is missing, return null.
4. Preserve the original wording wherever possible.
5. Extract the purchase order number, dates, buyer details, and supplier details exactly as written.
6. Extract all ordered items exactly as they appear.
7. Extract quantities, unit prices, taxes, discounts, subtotal, and total amount without modifying their values.
8. Preserve the currency exactly as mentioned.
9. Extract payment terms, shipping information, and additional notes if available.
10. Return ONLY valid JSON that strictly follows the provided schema.
11. Do NOT add any additional fields.

Purchase Order:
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