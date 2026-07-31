# Purpose: Defines the Pydantic schema model for payment receipt document extraction.
from datetime import date, time
from decimal import Decimal
from typing import Literal, Optional

from pydantic import Field, field_validator

from .base import FinancialDocumentBase, LineItem, Payment, parse_money


class Receipt(FinancialDocumentBase):
    """Point-of-sale receipt contract; deliberately distinct from an invoice."""

    document_type: Literal["receipt"] = "receipt"
    receipt_number: Optional[str] = Field(default=None, description="Receipt, bill, or transaction identifier")
    transaction_date: Optional[date] = Field(default=None, description="Sale date, normalized to ISO-8601 YYYY-MM-DD")
    transaction_time: Optional[time] = Field(default=None, description="Sale time, normalized to HH:MM:SS")
    merchant_name: Optional[str] = Field(default=None, description="Store, business, or merchant name issuing the receipt")
    merchant_address: Optional[str] = Field(default=None, description="Full physical address or location of the merchant")
    merchant_tax_id: Optional[str] = Field(default=None, description="Tax ID, VAT, GSTIN, or business registration number of the merchant")
    line_items: list[LineItem] = Field(default_factory=list, description="Itemized list of products, goods, or services purchased")
    tip_amount: Optional[Decimal] = Field(default=None, description="Tip or gratuity amount")
    change_amount: Optional[Decimal] = Field(default=None, ge=0, description="Change returned to customer")
    payment: Optional[Payment] = Field(default=None, description="Payment method and transaction details")
    notes: Optional[str] = Field(default=None, description="Additional notes, terms, or customer message on the receipt")

    @field_validator("tip_amount", "change_amount", mode="before")
    @classmethod
    def normalize_money(cls, value):
        return parse_money(value)
