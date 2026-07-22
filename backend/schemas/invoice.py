from typing import List, Optional
from pydantic import Field

from .base import DocumentBase


class Invoice(DocumentBase):
    document_type: Optional[str] = "invoice"

    invoice_number: Optional[str] = Field(
        default=None,
        description="Unique invoice number"
    )

    invoice_date: Optional[str] = Field(
        default=None,
        description="Date on which the invoice was issued"
    )

    due_date: Optional[str] = Field(
        default=None,
        description="Invoice payment due date"
    )

    purchase_order_number: Optional[str] = Field(
        default=None,
        description="Associated purchase order number"
    )

    vendor_name: Optional[str] = Field(
        default=None,
        description="Name of the vendor or supplier"
    )

    vendor_email: Optional[str] = Field(
        default=None,
        description="Vendor email address"
    )

    vendor_phone: Optional[str] = Field(
        default=None,
        description="Vendor phone number"
    )

    vendor_address: Optional[str] = Field(
        default=None,
        description="Vendor address"
    )

    customer_name: Optional[str] = Field(
        default=None,
        description="Customer or buyer name"
    )

    customer_email: Optional[str] = Field(
        default=None,
        description="Customer email address"
    )

    customer_phone: Optional[str] = Field(
        default=None,
        description="Customer phone number"
    )

    customer_address: Optional[str] = Field(
        default=None,
        description="Customer address"
    )

    currency: Optional[str] = Field(
        default=None,
        description="Invoice currency"
    )

    subtotal: Optional[str] = Field(
        default=None,
        description="Subtotal amount before taxes"
    )

    tax_amount: Optional[str] = Field(
        default=None,
        description="Total tax amount"
    )

    discount: Optional[str] = Field(
        default=None,
        description="Discount amount if available"
    )

    total_amount: Optional[str] = Field(
        default=None,
        description="Final payable amount"
    )

    payment_terms: Optional[str] = Field(
        default=None,
        description="Payment terms mentioned in the invoice"
    )

    payment_method: Optional[str] = Field(
        default=None,
        description="Payment method if specified"
    )

    items: Optional[List[str]] = Field(
        default=None,
        description="List of products or services billed"
    )

    notes: Optional[str] = Field(
        default=None,
        description="Additional notes or remarks"
    )