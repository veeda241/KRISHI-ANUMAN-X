from datetime import datetime

from fastapi import APIRouter

from agentic_ai.agents.agricultural_agent import agricultural_agent
from backend.services.weather_service import weather_service
from digital_twin.state_updater import twin

router = APIRouter(tags=["advisory"])


@router.get("/advisory")
def advisory(lat: float | None = None, lon: float | None = None, q: str | None = None):
    snap = twin.snapshot()
    soil, crop = snap["soil"], snap["crop"]
    real_weather = weather_service.get_current(lat, lon) if lat and lon else None
    forecast = weather_service.get_forecast(lat, lon) if lat and lon else None
    wx = real_weather or snap["weather"]
    agent = agricultural_agent.advise(weather=wx, soil=soil, crop=crop, query=q)
    return {
        "advisories": agent["advisories"],
        "weather": wx,
        "soil": soil,
        "crop": crop,
        "forecast": forecast,
        "data_source": "live_api" if real_weather else "sensor_simulator",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "verified": agent["verification"]["verified"],
        "confidence": agent["verification"]["confidence"],
        "rag": agent["rag"],
    }
