"""CNN disease wrapper — loads PlantVillage weights when available."""
from ai.models.disease.predictor import disease_engine


def predict_from_path(image_path: str):
    return disease_engine.predict(image_path)
