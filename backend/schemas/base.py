
# backend/schemas/base.py

from typing import Optional
from pydantic import BaseModel, ConfigDict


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