from fastapi import APIRouter, File, UploadFile

from app.utils.file_upload import save_upload_file

router = APIRouter()


@router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    file_path = save_upload_file(file)
    return {
        "status": "success",
        "file_path": file_path,
    }
