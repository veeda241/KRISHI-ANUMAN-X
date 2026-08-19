"""Legacy shim — prefer ai.prediction._legacy for RF crop recommendation."""
from ai.prediction._legacy.random_forest_crop import CropRecommender, recommender

__all__ = ["CropRecommender", "recommender"]
