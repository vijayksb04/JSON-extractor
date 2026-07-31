# Purpose: Exports Invoice and Receipt document schema models for backend imports.
from .invoice import Invoice
from .receipt import Receipt

__all__ = ["Invoice", "Receipt"]
