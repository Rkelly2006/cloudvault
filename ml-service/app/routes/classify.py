from fastapi import APIRouter, UploadFile, File

from app.services.classifier import classify
from app.services.ocr import extract_text
from app.services.extractor import extract_document_text

router = APIRouter(tags=["Classify"])


@router.post("/classify")
async def classify_file(file: UploadFile = File(...)):
    buffer = await file.read()
    filename = file.filename or ""
    result = classify(buffer, filename, file.content_type)

    # Extract text so content-based search works:
    #  - images  -> Tesseract OCR
    #  - PDF / DOCX / text / code -> document extractor
    if result["category"] == "image":
        text = extract_text(buffer)
    else:
        text = extract_document_text(buffer, filename, file.content_type, result["category"])

    # Enrich tags with the most frequent content words (helps recall)
    if text:
        words = [w.lower() for w in text.split() if len(w) > 3 and w.isalpha()]
        from collections import Counter
        top = [w for w, _ in Counter(words).most_common(5)]
        result["tags"] = list(dict.fromkeys((result["tags"] or []) + top))

    return {
        "category": result["category"],
        "tags": result["tags"],
        "extracted_text": text[:8000],  # cap to keep the DB doc size sane
        "meta": result["meta"],
    }
