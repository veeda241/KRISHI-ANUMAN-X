"""Quiet legacy endpoints — not part of the live PDF model registry."""
from fastapi import APIRouter

from ai.prediction._legacy.random_forest_crop import recommender as legacy_rf

router = APIRouter(prefix="/legacy", tags=["legacy"])


@router.get("/recommend-crop")
def recommend_crop(
    n: float = 0.0,
    p: float = 0.0,
    k: float = 0.0,
    temp: float = 25.0,
    humidity: float = 60.0,
    ph: float = 6.5,
    rainfall: float = 100.0,
):
    """Archived AgriSens RandomForest — optional experiments only."""
    result = legacy_rf.predict(n, p, k, temp, humidity, ph, rainfall)
    result["endpoint"] = "/api/legacy/recommend-crop"
    result["note"] = "Legacy RF archived; live Stage-4 predictor is Tabular KAN"
    return result
