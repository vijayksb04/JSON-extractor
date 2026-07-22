from typing import Any


class DocumentValidator:
    """
    Validates whether extracted values are actually present
    in the original document to reduce hallucinations.
    """

    def __init__(self, document: str, extracted_data: dict):
        self.document = document.lower()
        self.data = extracted_data

    def _is_present(self, value: Any) -> bool:
        if value is None:
            return True

        if isinstance(value, (int, float)):
            value = str(value)

        if isinstance(value, str):
            value = value.strip()
            if value == "":
                return True
            return value.lower() in self.document

        return False

    def _validate(self, obj):
        if isinstance(obj, dict):
            validated = {}

            for key, value in obj.items():
                validated[key] = self._validate(value)

            return validated

        elif isinstance(obj, list):
            validated_list = []

            for item in obj:
                validated_list.append(self._validate(item))

            return validated_list

        else:
            return {
                "value": obj,
                "verified": self._is_present(obj)
            }

    def validate(self):
        return self._validate(self.data)