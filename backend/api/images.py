import os
from datetime import datetime

from fastapi import APIRouter, File, HTTPException, UploadFile

from ai.models.disease.predictor import disease_engine
from backend.config import UPLOAD_FOLDER

router = APIRouter(tags=["images"])


@router.post("/upload-image")
async def upload_image(image: UploadFile = File(...)):
    if not image.filename:
        raise HTTPException(status_code=400, detail="No file selected")
    filename = f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{image.filename}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    with open(filepath, "wb") as handle:
        handle.write(await image.read())
    return disease_engine.predict(filepath, filename)
