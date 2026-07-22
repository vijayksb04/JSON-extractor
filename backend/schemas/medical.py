from typing import List, Optional
from pydantic import Field

from .base import DocumentBase


class MedicalRecord(DocumentBase):
    document_type: Optional[str] = "medical_record"

    patient_name: Optional[str] = Field(
        default=None,
        description="Full name of the patient"
    )

    patient_id: Optional[str] = Field(
        default=None,
        description="Unique patient identification number"
    )

    age: Optional[str] = Field(
        default=None,
        description="Age of the patient"
    )

    gender: Optional[str] = Field(
        default=None,
        description="Gender of the patient"
    )

    date_of_birth: Optional[str] = Field(
        default=None,
        description="Patient date of birth"
    )

    blood_group: Optional[str] = Field(
        default=None,
        description="Blood group of the patient"
    )

    hospital_name: Optional[str] = Field(
        default=None,
        description="Hospital or healthcare center name"
    )

    doctor_name: Optional[str] = Field(
        default=None,
        description="Consulting doctor's name"
    )

    visit_date: Optional[str] = Field(
        default=None,
        description="Date of consultation or hospital visit"
    )

    admission_date: Optional[str] = Field(
        default=None,
        description="Hospital admission date"
    )

    discharge_date: Optional[str] = Field(
        default=None,
        description="Hospital discharge date"
    )

    diagnosis: Optional[List[str]] = Field(
        default=None,
        description="Diagnosed medical conditions"
    )

    symptoms: Optional[List[str]] = Field(
        default=None,
        description="Symptoms reported by the patient"
    )

    medications: Optional[List[str]] = Field(
        default=None,
        description="Medicines prescribed"
    )

    allergies: Optional[List[str]] = Field(
        default=None,
        description="Known allergies of the patient"
    )

    procedures: Optional[List[str]] = Field(
        default=None,
        description="Medical procedures or surgeries performed"
    )

    lab_tests: Optional[List[str]] = Field(
        default=None,
        description="Laboratory tests recommended or performed"
    )

    test_results: Optional[List[str]] = Field(
        default=None,
        description="Results of laboratory or diagnostic tests"
    )

    vital_signs: Optional[List[str]] = Field(
        default=None,
        description="Recorded vital signs such as BP, pulse, temperature"
    )

    prescription: Optional[List[str]] = Field(
        default=None,
        description="Prescription instructions"
    )

    follow_up_date: Optional[str] = Field(
        default=None,
        description="Scheduled follow-up visit date"
    )

    insurance_provider: Optional[str] = Field(
        default=None,
        description="Health insurance provider"
    )

    insurance_policy_number: Optional[str] = Field(
        default=None,
        description="Insurance policy number"
    )

    notes: Optional[str] = Field(
        default=None,
        description="Additional medical notes or observations"
    )