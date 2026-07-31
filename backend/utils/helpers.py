# Purpose: Helper functions for validating filenames, generating UUID names, saving uploads, and file cleanup.
import os
import uuid

from config import Config


def allowed_file(filename: str) -> bool:
    """
    Check whether the uploaded file has a supported extension.
    """
    return (
        "." in filename and
        filename.rsplit(".", 1)[1].lower() in Config.ALLOWED_EXTENSIONS
    )


def generate_unique_filename(filename: str) -> str:
    """
    Generate a unique filename while preserving the original extension.
    """
    extension = filename.rsplit(".", 1)[1].lower()

    unique_filename = f"{uuid.uuid4().hex}.{extension}"

    return unique_filename


def ensure_directory_exists(directory: str):
    """
    Create a directory if it does not already exist.
    """
    os.makedirs(directory, exist_ok=True)


def save_uploaded_file(file, upload_folder: str) -> str:
    """
    Save an uploaded Flask FileStorage object.
    Returns the absolute path of the saved file.
    """
    ensure_directory_exists(upload_folder)

    filename = generate_unique_filename(file.filename)

    file_path = os.path.join(upload_folder, filename)

    file.save(file_path)

    return file_path


def remove_file(file_path: str):
    """
    Remove a file if it exists.
    """
    if os.path.exists(file_path):
        os.remove(file_path)