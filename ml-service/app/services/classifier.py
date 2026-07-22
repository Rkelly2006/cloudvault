"""
File classifier. Combines:
  1. MIME/extension-based fast path (deterministic).
  2. Filename NLP — extract keywords as tags.
  3. Image tag heuristics (dominant-color buckets) for image files.

A real production system would replace step 3 with a CNN
(e.g., MobileNetV2 or CLIP zero-shot) — we keep the dependency footprint
small for a student project but the architecture is identical: this
function is the only thing that would change.
"""
from __future__ import annotations
import io
import os
import re
from typing import Tuple

import filetype
from PIL import Image

EXT_CATEGORY = {
    "jpg": "image", "jpeg": "image", "png": "image", "gif": "image", "webp": "image",
    "bmp": "image", "svg": "image", "heic": "image", "tiff": "image",
    "mp4": "video", "mov": "video", "avi": "video", "mkv": "video", "webm": "video", "flv": "video",
    "mp3": "audio", "wav": "audio", "flac": "audio", "aac": "audio", "ogg": "audio", "m4a": "audio",
    "pdf": "pdf",
    "doc": "document", "docx": "document", "odt": "document", "txt": "document",
    "rtf": "document", "md": "document", "xls": "document", "xlsx": "document",
    "ppt": "document", "pptx": "document", "csv": "document",
    "zip": "archive", "rar": "archive", "7z": "archive", "tar": "archive", "gz": "archive",
    "js": "code", "ts": "code", "tsx": "code", "jsx": "code", "py": "code", "java": "code",
    "cpp": "code", "c": "code", "h": "code", "rb": "code", "go": "code", "rs": "code",
    "php": "code", "cs": "code", "sql": "code", "ipynb": "code",
}

STOPWORDS = set("""
the a an and or but is are was were be been being of in on at to for with by from as it
this that these those i you he she we they me him her us them my your his their our
its as into onto upon than then so such not no yes can will would could should may might
""".split())


def detect_category(buffer: bytes, filename: str, mime: str | None) -> str:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext in EXT_CATEGORY:
        return EXT_CATEGORY[ext]
    if mime:
        if mime.startswith("image/"):
            return "image"
        if mime.startswith("video/"):
            return "video"
        if mime.startswith("audio/"):
            return "audio"
        if mime == "application/pdf":
            return "pdf"
    # Try to sniff from magic bytes
    kind = filetype.guess(buffer)
    if kind:
        return EXT_CATEGORY.get(kind.extension, "other")
    return "other"


def extract_filename_tags(filename: str) -> list[str]:
    base = re.sub(r"\.[^.]+$", "", filename)  # drop ext
    parts = re.split(r"[\s_\-\(\)\[\]\.]+", base.lower())
    tags = [p for p in parts if p and p not in STOPWORDS and len(p) >= 3 and not p.isdigit()]
    # de-dupe, preserve order
    seen, out = set(), []
    for t in tags:
        if t not in seen:
            seen.add(t)
            out.append(t)
    return out[:8]


def image_tags(buffer: bytes) -> list[str]:
    """Cheap heuristic image tags from dominant colour and aspect ratio."""
    try:
        img = Image.open(io.BytesIO(buffer)).convert("RGB")
    except Exception:
        return []
    w, h = img.size
    ratio = w / h if h else 1
    tags = []
    if ratio > 1.5:
        tags.append("landscape")
    elif ratio < 0.7:
        tags.append("portrait")
    else:
        tags.append("square")

    # Dominant color bucket
    small = img.resize((50, 50))
    pixels = list(small.getdata())
    if pixels:
        avg = tuple(sum(c) // len(pixels) for c in zip(*pixels))
        r, g, b = avg
        brightness = (r + g + b) / 3
        if brightness < 60:
            tags.append("dark")
        elif brightness > 200:
            tags.append("bright")
        # crude color tag
        if r > g + 30 and r > b + 30:
            tags.append("warm")
        elif b > r + 30 and b > g + 30:
            tags.append("cool")
        elif g > r + 30 and g > b + 30:
            tags.append("green")
    return tags


def classify(buffer: bytes, filename: str, mime: str | None) -> dict:
    category = detect_category(buffer, filename, mime)
    tags = extract_filename_tags(filename)
    if category == "image":
        tags = list(dict.fromkeys(tags + image_tags(buffer)))
    return {
        "category": category,
        "tags": tags,
        "meta": {
            "filename_tags": extract_filename_tags(filename),
            "detected_from": "extension" if "." in filename else "magic-bytes",
        },
    }
