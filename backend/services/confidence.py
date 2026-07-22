from typing import Any


class ConfidenceScorer:
    """
    Computes an explainable confidence score based on:
    1. Schema completeness
    2. Evidence verification
    """

    def __init__(self, validated_data: dict):
        self.validated_data = validated_data

        self.total_fields = 0
        self.filled_fields = 0
        self.verified_fields = 0

    def _traverse(self, obj: Any):
        if isinstance(obj, dict):

            if "value" in obj and "verified" in obj:
                self.total_fields += 1

                value = obj["value"]

                if value not in [None, "", [], {}]:
                    self.filled_fields += 1

                    if obj["verified"]:
                        self.verified_fields += 1

            else:
                for value in obj.values():
                    self._traverse(value)

        elif isinstance(obj, list):
            for item in obj:
                self._traverse(item)

    def calculate(self):
        self._traverse(self.validated_data)

        if self.total_fields == 0:
            return {
                "confidence": 0.0,
                "completeness": 0.0,
                "verification": 0.0,
                "total_fields": 0,
                "filled_fields": 0,
                "verified_fields": 0,
            }

        completeness = self.filled_fields / self.total_fields

        verification = (
            self.verified_fields / self.filled_fields
            if self.filled_fields > 0
            else 0.0
        )

        confidence = (
            0.4 * verification +
            0.6 * completeness
        )

        return {
            "confidence": round(confidence * 100, 2),
            "completeness": round(completeness * 100, 2),
            "verification": round(verification * 100, 2),
            "total_fields": self.total_fields,
            "filled_fields": self.filled_fields,
            "verified_fields": self.verified_fields,
        }