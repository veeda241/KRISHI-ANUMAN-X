"""Legacy import shims — prefer digital_twin / backend / ai packages."""
from digital_twin.farm_state import simulator
from ai.feature_engineering.spectral_features import analyzer
from backend.services.weather_service import advisory_engine, weather_service, FarmerAdvisory
from ai.prediction._legacy.random_forest_crop import recommender as crop_recommender

__all__ = [
    "simulator",
    "analyzer",
    "advisory_engine",
    "weather_service",
    "FarmerAdvisory",
    "crop_recommender",
]
