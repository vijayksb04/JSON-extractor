# Purpose: Calculates confidence, completeness, and verification scores for extracted fields.
from typing import Any


class ConfidenceScorer:
    """Scores filled fields, available source evidence, and financial reconciliation."""

    def __init__(self, validated_result: dict):
        self.fields = validated_result["fields"]
        self.checks = validated_result["validation"]["checks"]
        self.total_fields = self.filled_fields = self.verified_fields = 0
        self.evidence_available = 0

    def _traverse(self, obj: Any):
        if isinstance(obj, dict):
            if "value" in obj and "verified" in obj:
                self.total_fields += 1
                if obj["value"] not in (None, "", [], {}):
                    self.filled_fields += 1
                    if obj["verified"] is not None:
                        self.evidence_available += 1
                        self.verified_fields += 1 if obj["verified"] is True else 0
            else:
                for value in obj.values():
                    self._traverse(value)
        elif isinstance(obj, list):
            for item in obj:
                self._traverse(item)

    def calculate(self):
        self._traverse(self.fields)
        completeness = self.filled_fields / self.total_fields if self.total_fields else 0.0
        verification = self.verified_fields / self.evidence_available if self.evidence_available else None
        applicable_checks = [check for check in self.checks if check["status"] != "not_applicable"]
        sanity = sum(check["status"] == "pass" for check in applicable_checks) / len(applicable_checks) if applicable_checks else None
        # Visual documents cannot be locally text-verified, so omit—not fail—the evidence component.
        components = [(0.35, completeness)]
        if verification is not None:
            components.append((0.40, verification))
        if sanity is not None:
            components.append((0.25, sanity))
        weight = sum(item[0] for item in components)
        confidence = sum(item[0] * item[1] for item in components) / weight
        return {
            "confidence": round(confidence * 100, 2),
            "completeness": round(completeness * 100, 2),
            "verification": round(verification * 100, 2) if verification is not None else None,
            "sanity": round(sanity * 100, 2) if sanity is not None else None,
            "total_fields": self.total_fields,
            "filled_fields": self.filled_fields,
            "verified_fields": self.verified_fields,
        }
