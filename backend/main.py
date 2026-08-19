"""
KRISHI-ANUMAN-X — FastAPI entry point
Preserves the existing /api contract used by the React frontend.
"""
import os
import sys
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.api import api_router
from backend.config import UPLOAD_FOLDER
from ai.models.disease.predictor import disease_engine
from ai.models.pest.predictor import pest_engine

app = FastAPI(
    title="KRISHI-ANUMAN-X",
    description="Spectral + multimodal + agentic farm intelligence",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
static_dir = ROOT / "static" / "uploads"
static_dir.mkdir(parents=True, exist_ok=True)
app.mount("/static/uploads", StaticFiles(directory=str(UPLOAD_FOLDER)), name="uploads")


@app.get("/")
def root():
    return {
        "name": "KRISHI-ANUMAN-X",
        "docs": "/docs",
        "disease_model_loaded": disease_engine.loaded,
        "pest_model_loaded": pest_engine.loaded,
    }


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    print("=" * 60)
    print("  KRISHI-ANUMAN-X")
    print(f"  Disease CNN: {'LOADED' if disease_engine.loaded else 'fallback'}")
    print(f"  Pest ViT:    {'LOADED' if pest_engine.loaded else 'fallback'}")
    print("  API: http://localhost:5000/docs")
    print("=" * 60)
    uvicorn.run("backend.main:app", host="0.0.0.0", port=5000, reload=True)
