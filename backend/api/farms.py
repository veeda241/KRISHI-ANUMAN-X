from datetime import datetime

from fastapi import APIRouter

from digital_twin.state_updater import twin

router = APIRouter(tags=["farms"])


@router.get("/dashboard")
def dashboard():
    snap = twin.refresh()
    from ai.models.disease.predictor import disease_engine
    from ai.models.pest.predictor import pest_engine

    return {
        **{k: snap[k] for k in ("soil", "weather", "crop", "alerts", "zones", "kpis")},
        "farm": snap["farm"],
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "disease_model_loaded": disease_engine.loaded,
        "pest_model_loaded": pest_engine.loaded,
    }


@router.get("/farms")
def list_farms():
    snap = twin.snapshot()
    return {"farms": [snap["farm"]], "zones": snap["zones"]}


@router.get("/sensor-data")
def sensor_data():
    return {
        "soil": twin.soil(),
        "weather": twin.weather(),
        "crop": twin.crop(),
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    }


@router.get("/historical-data")
def historical_data(hours: int = 24):
    return twin.historical(hours=hours)


@router.get("/alerts")
def alerts():
    return twin.alerts()
