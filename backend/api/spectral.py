import numpy as np
from fastapi import APIRouter

from ai.feature_engineering.spectral_features import analyzer
from ai.multispectral.msi_analysis import analyze_msi
from ai.spectral_ai.spectral_reconstruction import reconstruct_spectrum

router = APIRouter(tags=["spectral"])


@router.get("/field-analysis")
def field_analysis():
    return analyzer.generate_field_analysis()


@router.get("/spectral/msi")
def msi(zone: str = "North Field"):
    return analyze_msi(zone)


@router.post("/spectral/reconstruct")
def reconstruct(payload: dict | None = None):
    payload = payload or {}
    method = payload.get("method", "hscnn_plus")
    rgb = np.array(payload.get("rgb") or np.random.rand(32, 32, 3), dtype=np.float32)
    return reconstruct_spectrum(rgb, method=method)
