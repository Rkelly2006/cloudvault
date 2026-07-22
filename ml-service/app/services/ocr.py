"""
OCR with Tesseract (via pytesseract). Silently no-ops if tesseract isn't
installed — the endpoint will return an empty string rather than crash,
so demos work even when the container is built without tesseract.
"""
from __future__ import annotations
import io
import os

import pytesseract
from PIL import Image

# Allow operators to point at a non-standard tesseract install (e.g., Windows)
_cmd = os.getenv("TESSERACT_CMD")
if _cmd:
    pytesseract.pytesseract.tesseract_cmd = _cmd


def extract_text(image_bytes: bytes) -> str:
    try:
        img = Image.open(io.BytesIO(image_bytes))
        # Convert to RGB to be safe (some PDFs/PNGs come as RGBA / P)
        if img.mode not in ("L", "RGB"):
            img = img.convert("RGB")
        text = pytesseract.image_to_string(img)
        return (text or "").strip()
    except pytesseract.TesseractNotFoundError:
        return ""
    except Exception:
        return ""
