"""
Document text extraction for content-based search.

Pulls the actual text out of uploaded documents so it can be stored on the
File record (extractedText) and indexed for search. Each extractor is guarded:
if a library or file is unreadable it returns "" rather than crashing, so an
upload never fails because of extraction.

  - PDF        -> pypdf
  - DOCX       -> python-docx
  - TXT / code / CSV / MD / plain text -> UTF-8 decode
  - images are handled separately by ocr.extract_text (Tesseract)
"""
from __future__ import annotations
import io

# extensions we read directly as UTF-8 text
_TEXT_EXTS = {
    "txt", "md", "markdown", "csv", "tsv", "log", "json", "xml", "yml", "yaml",
    "js", "ts", "tsx", "jsx", "py", "java", "c", "cpp", "h", "hpp", "cs", "rb",
    "go", "rs", "php", "sql", "sh", "html", "css",
}


def _ext(filename: str) -> str:
    return filename.rsplit(".", 1)[-1].lower() if "." in filename else ""


def _from_pdf(buffer: bytes) -> str:
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(buffer))
        parts = []
        for page in reader.pages:
            parts.append(page.extract_text() or "")
        return "\n".join(parts).strip()
    except Exception:
        return ""


def _from_docx(buffer: bytes) -> str:
    try:
        import docx
        document = docx.Document(io.BytesIO(buffer))
        parts = [p.text for p in document.paragraphs]
        for table in document.tables:
            for row in table.rows:
                parts.append(" ".join(cell.text for cell in row.cells))
        return "\n".join(parts).strip()
    except Exception:
        return ""


def _from_text(buffer: bytes) -> str:
    try:
        return buffer.decode("utf-8", errors="ignore").strip()
    except Exception:
        return ""


def extract_document_text(buffer: bytes, filename: str, mime: str | None, category: str) -> str:
    """Return the textual content of a non-image document, or "" if none."""
    ext = _ext(filename)
    mime = (mime or "").lower()

    if ext == "pdf" or category == "pdf" or mime == "application/pdf":
        return _from_pdf(buffer)

    if ext == "docx" or mime.endswith("wordprocessingml.document"):
        return _from_docx(buffer)

    if ext in _TEXT_EXTS or category == "code" or mime.startswith("text/"):
        return _from_text(buffer)

    return ""
