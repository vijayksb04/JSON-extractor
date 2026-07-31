# Purpose: Defines the Pydantic schema model for purchase order document extraction.
from typing import List, Optional
from pydantic import Field

from .base import DocumentBase


class PurchaseOrder(DocumentBase):
    document_type: Optional[str] = "purchase_order"

    purchase_order_number: Optional[str] = Field(
        default=None,
        description="Unique purchase order number"
    )

    purchase_order_date: Optional[str] = Field(
        default=None,
        description="Date on which the purchase order was created"
    )

    expected_delivery_date: Optional[str] = Field(
        default=None,
        description="Expected delivery date"
    )

    buyer_name: Optional[str] = Field(
        default=None,
        description="Name of the buyer or purchasing organization"
    )

    buyer_email: Optional[str] = Field(
        default=None,
        description="Buyer email address"
    )

    buyer_phone: Optional[str] = Field(
        default=None,
        description="Buyer phone number"
    )

    buyer_address: Optional[str] = Field(
        default=None,
        description="Buyer address"
    )

    supplier_name: Optional[str] = Field(
        default=None,
        description="Name of the supplier or vendor"
    )

    supplier_email: Optional[str] = Field(
        default=None,
        description="Supplier email address"
    )

    supplier_phone: Optional[str] = Field(
        default=None,
        description="Supplier phone number"
    )

    supplier_address: Optional[str] = Field(
        default=None,
        description="Supplier address"
    )

    currency: Optional[str] = Field(
        default=None,
        description="Currency used in the purchase order"
    )

    items: Optional[List[str]] = Field(
        default=None,
        description="List of ordered products or services"
    )

    quantities: Optional[List[str]] = Field(
        default=None,
        description="Quantity corresponding to each ordered item"
    )

    unit_prices: Optional[List[str]] = Field(
        default=None,
        description="Unit price corresponding to each ordered item"
    )

    subtotal: Optional[str] = Field(
        default=None,
        description="Subtotal amount before taxes and discounts"
    )

    tax_amount: Optional[str] = Field(
        default=None,
        description="Applicable tax amount"
    )

    discount: Optional[str] = Field(
        default=None,
        description="Discount amount if mentioned"
    )

    total_amount: Optional[str] = Field(
        default=None,
        description="Total purchase order amount"
    )

    payment_terms: Optional[str] = Field(
        default=None,
        description="Payment terms specified in the purchase order"
    )

    shipping_method: Optional[str] = Field(
        default=None,
        description="Shipping or delivery method"
    )

    shipping_address: Optional[str] = Field(
        default=None,
        description="Delivery or shipping address"
    )

    notes: Optional[str] = Field(
        default=None,
        description="Additional notes or special instructions"
    )