from typing import List, Optional
from pydantic import Field

from .base import DocumentBase


class Survey(DocumentBase):
    document_type: Optional[str] = "survey"

    survey_title: Optional[str] = Field(
        default=None,
        description="Title or name of the survey"
    )

    survey_id: Optional[str] = Field(
        default=None,
        description="Unique survey identifier if available"
    )

    respondent_name: Optional[str] = Field(
        default=None,
        description="Name of the respondent"
    )

    respondent_id: Optional[str] = Field(
        default=None,
        description="Respondent identification number"
    )

    respondent_email: Optional[str] = Field(
        default=None,
        description="Respondent email address"
    )

    submission_date: Optional[str] = Field(
        default=None,
        description="Date when the survey was submitted"
    )

    organization: Optional[str] = Field(
        default=None,
        description="Organization conducting the survey"
    )

    survey_category: Optional[str] = Field(
        default=None,
        description="Category or type of survey"
    )

    questions: Optional[List[str]] = Field(
        default=None,
        description="List of questions present in the survey"
    )

    responses: Optional[List[str]] = Field(
        default=None,
        description="Responses corresponding to the survey questions"
    )

    ratings: Optional[List[str]] = Field(
        default=None,
        description="Ratings or scores provided by the respondent"
    )

    feedback: Optional[str] = Field(
        default=None,
        description="Open-ended feedback or comments"
    )

    suggestions: Optional[str] = Field(
        default=None,
        description="Suggestions provided by the respondent"
    )

    overall_satisfaction: Optional[str] = Field(
        default=None,
        description="Overall satisfaction level if mentioned"
    )

    consent_given: Optional[str] = Field(
        default=None,
        description="Whether the respondent provided consent"
    )

    additional_notes: Optional[str] = Field(
        default=None,
        description="Additional remarks or notes from the survey"
    )