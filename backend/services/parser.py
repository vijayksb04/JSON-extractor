# Purpose: Converts Pydantic schemas to instructions and passes prompts to LLM service for JSON parsing.
from typing import Any

from services.llm import get_llm


class DocumentParser:
    def __init__(self, schema, prompt):
        self.schema = schema
        self.prompt = prompt
        self.llm = get_llm()

    def parse(self, document: str, file_path: str | None = None, file_part: Any | None = None):
        schema_instructions = self.schema.model_json_schema()
        # document_type is fixed by the selected registry schema, never inferred from content.
        schema_instructions.get("properties", {}).pop("document_type", None)
        required = schema_instructions.get("required", [])
        schema_instructions["required"] = [name for name in required if name != "document_type"]
        prompt = self.prompt.format(
            document=document,
            format_instructions=schema_instructions,
        )
        return self.llm.generate_json(schema=self.schema, prompt=prompt, file_path=file_path, file_part=file_part)
