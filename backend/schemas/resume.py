from pydantic import BaseModel, Field

from typing import List, Optional
from pydantic import Field

from .base import DocumentBase


class Resume(BaseModel):
    full_name: Optional[str] = Field(
        default=None,
        description="Full name of the candidate"
    )

    email: Optional[str] = Field(
        default=None,
        description="Primary email address"
    )

    phone: Optional[str] = Field(
        default=None,
        description="Primary phone number"
    )

    location: Optional[str] = Field(
        default=None,
        description="Current location"
    )

    skills: Optional[List[str]] = Field(
        default=None,
        description="List of technical and soft skills"
    )

    education: Optional[List[str]] = Field(
        default=None,
        description="Educational qualifications"
    )

    experience: Optional[List[str]] = Field(
        default=None,
        description="Professional work experience"
    )

    projects: Optional[List[str]] = Field(
        default=None,
        description="Projects completed"
    )