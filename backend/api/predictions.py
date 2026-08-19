import os
from datetime import datetime

from fastapi import APIRouter, File, HTTPException, UploadFile

from ai.models.pest.predictor import pest_engine
from ai.multimodal.fusion import fuse_modalities
from ai.prediction.kan_model import kan_model
from ai.temporal.forecasting import forecast_ndvi
from backend.config import UPLOAD_FOLDER
from digital_twin.state_updater import twin

router = APIRouter(tags=["predictions"])


@router.post("/pest-analyze")
async def pest_analyze(image: UploadFile = File(...)):
    if not image.filename:
        raise HTTPException(status_code=400, detail="No file selected")
    filename = f"pest_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{image.filename}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    with open(filepath, "wb") as handle:
        handle.write(await image.read())
    return pest_engine.predict(filepath, filename)


@router.get("/risk")
def risk():
    snap = twin.snapshot()
    crop, soil, weather = snap["crop"], snap["soil"], snap["weather"]
    fusion = fuse_modalities(crop=crop, spectrum=[], weather=weather, soil=soil)
    kan_risk = kan_model.predict_risk(fusion=fusion, crop=crop, soil=soil, weather=weather)
    kan_yield = kan_model.predict_yield(
        ndvi=float(crop.get("ndvi", 0.6)),
        moisture=float(soil.get("moisture", 45)),
        n=float(soil.get("nitrogen", 40)),
    )
    forecast = forecast_ndvi(twin.historical(hours=48), horizon=7, weather=weather)
    return {
        **kan_risk,
        "fusion": fusion,
        "kan_yield_t_ha": kan_yield,
        "forecast": forecast,
        "models": [
            {"id": "multimodal_fusion", "name": "Multimodal Late Fusion", "status": "demo_engine"},
            {"id": "kan", "name": "Tabular KAN (Stage 4)", "status": "demo_engine"},
            {"id": "bilstm", "name": "Bi-LSTM (14-day weather)", "status": "demo_engine"},
        ],
        "drivers": {
            "spectral": crop.get("ndvi"),
            "weather": weather.get("temperature"),
            "soil": soil.get("moisture"),
            "feature_path": crop.get("feature_path"),
        },
    }
