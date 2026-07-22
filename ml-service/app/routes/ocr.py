from fastapi import APIRouter, UploadFile, File

from app.services.ocr import extract_text

router = APIRouter(tags=["OCR"])


@router.post("/ocr")
async def ocr_endpoint(file: UploadFile = File(...)):
    buffer = await file.read()
    text = extract_text(buffer)
    return {"text": text, "length": len(text)}
