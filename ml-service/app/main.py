"""
FastAPI entry point for the ML microservice.

Endpoints:
  GET  /health          — liveness probe
  POST /classify        — multipart file upload → category, tags, OCR text
  POST /search          — semantic re-rank of candidate files
  POST /recommend       — recommendations based on recent activity
  POST /ocr             — OCR-only endpoint
"""
import os
from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.routes.classify import router as classify_router
from app.routes.search import router as search_router
from app.routes.ocr import router as ocr_router

load_dotenv()

API_KEY = os.getenv("ML_SERVICE_API_KEY", "")


def verify_api_key(x_api_key: str | None = Header(default=None)):
    """Lightweight shared-secret auth. Set ML_SERVICE_API_KEY="" to disable."""
    if not API_KEY:
        return True
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return True


app = FastAPI(
    title="Cloud Storage ML Service",
    description="ML microservice: classification, OCR, semantic search, recommendations.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "ml", "version": "1.0.0"}


app.include_router(classify_router, dependencies=[Depends(verify_api_key)])
app.include_router(search_router, dependencies=[Depends(verify_api_key)])
app.include_router(ocr_router, dependencies=[Depends(verify_api_key)])


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=os.getenv("ML_SERVICE_HOST", "0.0.0.0"),
        port=int(os.getenv("ML_SERVICE_PORT", "8000")),
        reload=True,
    )
