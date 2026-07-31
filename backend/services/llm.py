# Purpose: Encapsulates Google Gemini API client setup, file attachment prep, and text/JSON generation.
import json
import re
from pathlib import Path
from typing import Any

from google import genai
from google.genai import types

from config import Config
from exceptions import ExtractionError


class LLMService:
    _client = None

    @classmethod
    def get_client(cls):
        if not Config.GEMINI_API_KEY:
            raise RuntimeError("GEMINI_API_KEY is not configured. Add it to backend/.env.")
        if cls._client is None:
            cls._client = genai.Client(api_key=Config.GEMINI_API_KEY)
        return cls._client

    @staticmethod
    def prepare_file_part(file_path: str | None) -> Any | None:
        if not file_path:
            return None
        path = Path(file_path)
        mime_types = {
            ".pdf": "application/pdf",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
        }
        mime_type = mime_types.get(path.suffix.lower())
        if not mime_type:
            raise ValueError(f"Unsupported Gemini attachment type: {path.suffix}")
        return types.Part.from_bytes(data=path.read_bytes(), mime_type=mime_type)

    @classmethod
    def _contents(cls, prompt: str, file_path: str | None = None, file_part: Any | None = None):
        contents = [prompt]
        part = file_part if file_part is not None else cls.prepare_file_part(file_path)
        if part is not None:
            contents.append(part)
        return contents

    @classmethod
    def generate_text(cls, prompt: str, file_path: str | None = None, file_part: Any | None = None) -> str:
        response = cls.get_client().models.generate_content(
            model=Config.GEMINI_MODEL,
            contents=cls._contents(prompt, file_path=file_path, file_part=file_part),
            config=types.GenerateContentConfig(
                temperature=Config.TEMPERATURE,
                max_output_tokens=256,
            ),
        )
        return (response.text or "").strip()

    @classmethod
    def generate_json(cls, *, schema, prompt: str, file_path: str | None = None, file_part: Any | None = None, retries: int = 1):
        """Generate schema-constrained JSON, optionally grounding Gemini in the original file."""
        for attempt in range(retries + 1):
            try:
                response = cls.get_client().models.generate_content(
                    model=Config.GEMINI_MODEL,
                    contents=cls._contents(prompt, file_path=file_path, file_part=file_part),
                    config=types.GenerateContentConfig(
                        temperature=Config.TEMPERATURE,
                        max_output_tokens=Config.MAX_OUTPUT_TOKENS,
                        response_mime_type="application/json",
                        response_schema=schema,
                    ),
                )

                if getattr(response, "parsed", None) is not None:
                    payload = response.parsed
                else:
                    text = (response.text or "").strip()
                    if text.startswith("```"):
                        text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
                        text = re.sub(r"\s*```$", "", text).strip()
                    if not text:
                        raise ExtractionError("LLM response was empty or blocked by safety filters.")
                    try:
                        payload = json.loads(text)
                    except Exception as exc:
                        # Attempt simple string repair for truncated JSON
                        repaired_text = text
                        if repaired_text.count('"') % 2 != 0:
                            repaired_text += '"'
                        open_braces = repaired_text.count("{") - repaired_text.count("}")
                        open_brackets = repaired_text.count("[") - repaired_text.count("]")
                        repaired_text += "]" * max(0, open_brackets) + "}" * max(0, open_braces)
                        try:
                            payload = json.loads(repaired_text)
                        except Exception:
                            raise ExtractionError(f"Failed to parse LLM response as JSON: {exc}") from exc

                try:
                    return schema.model_validate(payload)
                except Exception as exc:
                    raise ExtractionError(f"Extracted JSON failed schema validation: {exc}") from exc

            except ExtractionError as exc:
                if attempt < retries:
                    continue
                raise exc


def get_llm():
    return LLMService
