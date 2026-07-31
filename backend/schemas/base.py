
# Purpose: Defines base Pydantic models, common line items, payment models, and money normalization utilities.

from datetime import date
from decimal import Decimal, InvalidOperation
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator


class DocumentBase(BaseModel):
    """
    Base schema inherited by every document schema.
    """

    model_config = ConfigDict(
        populate_by_name=True,
        extra="ignore",          # Ignore unexpected fields
        validate_assignment=True,
        use_enum_values=True
    )

    document_type: Optional[str] = None


class FinancialDocumentBase(DocumentBase):
    """Common fields for monetary documents. Decimal values serialize as JSON strings."""

    currency: Optional[str] = Field(default=None, min_length=3, max_length=3)
    # Signed amounts are valid for credit notes/refunds. Reconciliation happens downstream.
    subtotal: Optional[Decimal] = None
    tax_amount: Optional[Decimal] = None
    discount_amount: Optional[Decimal] = None
    total_amount: Optional[Decimal] = None

    @field_validator("subtotal", "tax_amount", "discount_amount", "total_amount", mode="before")
    @classmethod
    def normalize_money(cls, value):
        return parse_money(value)

    @field_validator("currency", mode="before")
    @classmethod
    def normalize_currency(cls, value):
        return value.upper().strip() if isinstance(value, str) and value.strip() else None


class Party(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: Optional[str] = None
    address: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    tax_id: Optional[str] = None


class Payment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    method: Optional[str] = Field(default=None, description="Payment method (e.g. Credit Card, Wire Transfer, Cash, UPI)")
    status: Optional[str] = Field(default=None, description="Payment status (e.g. Completed, Paid, Pending)")
    transaction_id: Optional[str] = Field(default=None, description="Transaction ID or reference code")
    authorization_code: Optional[str] = Field(default=None, description="Authorization or approval code")
    reference_number: Optional[str] = Field(default=None, description="Bank or payment reference number")
    card_type: Optional[str] = Field(default=None, description="Card brand or network (e.g. Visa, Mastercard, AMEX)")
    card_last_four: Optional[str] = Field(default=None, pattern=r"^\d{4}$", description="Last 4 digits of payment card")
    wallet_name: Optional[str] = Field(default=None, description="Digital wallet name")
    upi_id: Optional[str] = Field(default=None, description="UPI ID or VPA")
    cashier: Optional[str] = Field(default=None, description="Cashier name or employee ID")
    terminal_id: Optional[str] = Field(default=None, description="POS terminal identifier")
    register_number: Optional[str] = Field(default=None, description="Register or lane number")


class LineItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    description: str = Field(min_length=1, description="Item name, product title, or service description")
    quantity: Optional[Decimal] = Field(default=None, ge=0, description="Quantity of units purchased")
    unit_price: Optional[Decimal] = Field(default=None, description="Price per individual unit")
    discount_amount: Optional[Decimal] = Field(default=None, description="Discount amount applied to this line item")
    line_total: Optional[Decimal] = Field(default=None, description="Extended line total amount (qty * unit_price)")
    sku: Optional[str] = Field(default=None, description="Product SKU, item code, or part number")

    @field_validator("quantity", "unit_price", "discount_amount", "line_total", mode="before")
    @classmethod
    def normalize_numbers(cls, value):
        return parse_money(value)


def parse_money(value):
    """Parse common US, European, and Indian monetary formats into a Decimal."""
    if value in (None, ""):
        return None
    if isinstance(value, Decimal):
        return value
    cleaned = str(value).strip().replace("\u00a0", " ")
    # Currency symbols may precede accounting parentheses, e.g. $(1,000.00).
    is_parenthesized_negative = "(" in cleaned and ")" in cleaned
    if is_parenthesized_negative:
        cleaned = cleaned.replace("(", "").replace(")", "")
    cleaned = cleaned.replace(" ", "").replace("'", "")
    cleaned = "".join(character for character in cleaned if character.isdigit() or character in ".,-")
    if not cleaned or cleaned in {"-", ".", ","}:
        raise ValueError(f"Invalid monetary value: {value}")

    comma_index, dot_index = cleaned.rfind(","), cleaned.rfind(".")
    if comma_index >= 0 and dot_index >= 0:
        # The rightmost separator is the decimal marker: 1.234,56 or 1,234.56.
        decimal_marker = "," if comma_index > dot_index else "."
        thousands_marker = "." if decimal_marker == "," else ","
        cleaned = cleaned.replace(thousands_marker, "").replace(decimal_marker, ".")
    elif comma_index >= 0:
        fraction = cleaned.rsplit(",", 1)[1]
        cleaned = cleaned.replace(",", ".") if len(fraction) in {1, 2} else cleaned.replace(",", "")
    elif dot_index >= 0:
        # Multiple dots (e.g. 1.000.000) are thousands separators; a single dot is a decimal marker.
        if cleaned.count(".") > 1:
            cleaned = cleaned.replace(".", "")

    if is_parenthesized_negative and not cleaned.startswith("-"):
        cleaned = f"-{cleaned}"
    try:
        return Decimal(cleaned)
    except InvalidOperation as exc:
        raise ValueError(f"Invalid monetary value: {value}") from exc
