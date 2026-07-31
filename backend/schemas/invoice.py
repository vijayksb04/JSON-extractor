# Purpose: Defines the Pydantic schema model for invoice document extraction.
from datetime import date
from decimal import Decimal
from typing import Literal, Optional

from pydantic import Field

from .base import FinancialDocumentBase, LineItem, Party, Payment


class Invoice(FinancialDocumentBase):
    """Normalized invoice contract. Decimal money serializes as JSON strings for precision."""

    document_type: Literal["invoice"] = "invoice"
    invoice_number: Optional[str] = Field(default=None, description="Supplier's invoice identifier")
    issue_date: Optional[date] = Field(default=None, description="Invoice issue date, normalized to ISO-8601")
    due_date: Optional[date] = Field(default=None, description="Payment due date, normalized to ISO-8601")
    purchase_order_number: Optional[str] = None
    seller: Optional[Party] = None
    buyer: Optional[Party] = None
    line_items: list[LineItem] = Field(default_factory=list)
    payment_terms: Optional[str] = None
    payment: Optional[Payment] = None
    notes: Optional[str] = None
