"""Legacy prediction modules (not part of the live PDF pipeline)."""
from .random_forest_crop import CropRecommender, recommender, MODEL_LOADED, DISPLAY_NAME

__all__ = ["CropRecommender", "recommender", "MODEL_LOADED", "DISPLAY_NAME"]
