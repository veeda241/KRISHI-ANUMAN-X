from fastapi import APIRouter

from backend.services.weather_service import FarmerAdvisory, weather_service

router = APIRouter(tags=["weather"])


@router.get("/weather")
def weather(lat: float | None = None, lon: float | None = None):
    if lat is not None and lon is not None:
        current = weather_service.get_current(lat, lon)
        forecast = weather_service.get_forecast(lat, lon)
        if current:
            return {"weather": current, "forecast": forecast, "source": "live_api"}
    return {"weather": None, "forecast": None, "source": "unavailable"}


@router.get("/seasonal-calendar")
def seasonal_calendar(month: int | None = None):
    return FarmerAdvisory.get_seasonal_calendar(month)
