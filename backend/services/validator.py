# Purpose: Performs document text evidence verification and financial math sanity checks.
"""Evidence matching and financial sanity checks for invoice-like documents."""

import re
import unicodedata
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from typing import Any

from schemas.base import parse_money

MONEY_TOLERANCE = Decimal("0.01")
MONEY_PATTERN = re.compile(
    r"(?:[$€£₹]|usd|eur|inr)?\s*-?\(?\d(?:[\d,.' ]*\d)?\)?",
    re.IGNORECASE,
)
CANONICAL_NUMBER_PATTERN = re.compile(r"-?\d+(?:\.\d+)?$")


def normalize_text(value: str) -> str:
    value = unicodedata.normalize("NFKC", value).lower()
    return re.sub(r"\s+", " ", value).strip()


def parse_decimal(value: Any) -> Decimal | None:
    try:
        return parse_money(value)
    except (InvalidOperation, ValueError, TypeError):
        return None


def parse_known_date(value: str) -> date | None:
    """Parse the unambiguous date representations emitted by the schema."""
    for pattern in ("%Y-%m-%d", "%B %d, %Y", "%b %d, %Y"):
        try:
            return datetime.strptime(value, pattern).date()
        except ValueError:
            continue
    return None


class DocumentValidator:
    """Produces nested field evidence plus explicit reconciliation checks."""

    def __init__(self, document: str, extracted_data: dict):
        self.document = normalize_text(document)
        self.data = extracted_data
        self.checks: list[dict] = []
        self.document_amounts = [
            amount for match in MONEY_PATTERN.findall(self.document)
            if (amount := parse_decimal(match)) is not None
        ]

    def _is_present(self, value: Any) -> bool | None:
        if value in (None, "", [], {}):
            return None
        if not self.document:
            return None  # visual input has no local OCR evidence
        if isinstance(value, (int, float, Decimal)):
            amount = parse_decimal(value)
            return any(abs(item - amount) <= MONEY_TOLERANCE for item in self.document_amounts)
        if isinstance(value, str):
            candidate = normalize_text(value)
            if candidate.isalnum() and len(candidate) < 4:
                text_match = re.search(rf"(?<!\w){re.escape(candidate)}(?!\w)", self.document)
            else:
                text_match = candidate in self.document
            if text_match:
                return True
            if CANONICAL_NUMBER_PATTERN.fullmatch(candidate):
                amount = parse_decimal(candidate)
                return any(abs(item - amount) <= MONEY_TOLERANCE for item in self.document_amounts)
            if re.fullmatch(r"\d{2}:\d{2}(?::\d{2})?", value):
                # Receipt text commonly prints HH:MM while Pydantic serializes time as HH:MM:SS.
                return value[:5] in self.document
            parsed = parse_known_date(value)
            if parsed:
                long_form = f"{parsed.strftime('%B')} {parsed.day}, {parsed.year}".lower()
                return parsed.isoformat() in self.document or long_form in self.document
            return False
        if isinstance(value, date):
            return value.isoformat() in self.document
        return False

    def _validate(self, obj: Any):
        if isinstance(obj, dict):
            return {key: self._validate(value) for key, value in obj.items()}
        if isinstance(obj, list):
            return [self._validate(item) for item in obj]
        return {"value": obj, "verified": self._is_present(obj)}

    def _add_check(self, name: str, passed: bool | None, message: str, difference: Decimal | None = None):
        self.checks.append({
            "name": name,
            "status": "pass" if passed is True else "fail" if passed is False else "not_applicable",
            "message": message,
            **({"difference": str(difference)} if difference is not None else {}),
        })

    def _check_financials(self):
        items = self.data.get("line_items", [])
        known_item_totals = []
        for index, item in enumerate(items):
            quantity, unit_price, discount, line_total = (parse_decimal(item.get(key)) for key in ("quantity", "unit_price", "discount_amount", "line_total"))
            if quantity is not None and unit_price is not None and line_total is not None:
                expected = quantity * unit_price - (discount if discount is not None else Decimal("0"))
                diff = abs(expected - line_total)
                self._add_check(f"line_item_{index + 1}_total", diff <= MONEY_TOLERANCE, "quantity × unit price − discount matches line total", diff)
            if line_total is not None:
                known_item_totals.append(line_total)

        subtotal = parse_decimal(self.data.get("subtotal"))
        if subtotal is not None and known_item_totals:
            diff = abs(sum(known_item_totals) - subtotal)
            self._add_check("line_items_sum", diff <= MONEY_TOLERANCE, "line item totals match subtotal", diff)

        total = parse_decimal(self.data.get("total_amount"))
        tax = parse_decimal(self.data.get("tax_amount"))
        discount = parse_decimal(self.data.get("discount_amount"))
        tip = parse_decimal(self.data.get("tip_amount"))
        tax = tax if tax is not None else Decimal("0")
        discount = discount if discount is not None else Decimal("0")
        tip = tip if tip is not None else Decimal("0")
        if subtotal is not None and total is not None:
            expected = subtotal + tax + tip - discount
            diff = abs(expected - total)
            self._add_check("document_total", diff <= MONEY_TOLERANCE, "subtotal + tax + tip − discount matches total", diff)

    def validate(self):
        self._check_financials()
        failed = any(check["status"] == "fail" for check in self.checks)
        return {
            "fields": self._validate(self.data),
            "validation": {"status": "warning" if failed else "pass", "checks": self.checks},
        }
