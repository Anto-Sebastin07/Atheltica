import os
import shutil
import uuid

from fastapi import UploadFile

from app.core.config import UPLOAD_DIR

os.makedirs(UPLOAD_DIR, exist_ok=True)


def save_upload_file(file: UploadFile) -> str:
    extension = file.filename.split(".")[-1] if file.filename and "." in file.filename else "bin"
    unique_name = f"{uuid.uuid4()}.{extension}"
    file_path = os.path.join(UPLOAD_DIR, unique_name)

    print(f"Saving file to {file_path}")

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return file_path
