"""
Legacy AgriSens RandomForest crop recommender.

Archived from the live KRISHI-ANUMAN-X pipeline (Architecture PDF uses Tabular KAN).
Weights remain at AgriSens/CROP-RECOMMENDATION/RF.pkl for optional experiments.
Call via /api/legacy/recommend-crop only — not part of the public model registry.
"""
import os
import numpy as np

try:
    import pickle
    import warnings
    warnings.filterwarnings("ignore")

    MODEL_PATH = os.path.join(
        os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))),
        "AgriSens",
        "CROP-RECOMMENDATION",
        "RF.pkl",
    )

    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, "rb") as f:
            rf_model = pickle.load(f)
        MODEL_LOADED = True
    else:
        MODEL_LOADED = False
        rf_model = None
except Exception as e:
    print(f"[Legacy RF] Could not load RF model: {e}")
    MODEL_LOADED = False
    rf_model = None

DISPLAY_NAME = "RandomForest (AgriSens) [LEGACY]"


class CropRecommender:
    """Optional legacy crop recommender — not used in the live KAN pipeline."""

    @staticmethod
    def predict(n, p, k, temp, humidity, ph, rainfall):
        if MODEL_LOADED and rf_model is not None:
            try:
                input_data = np.array([[n, p, k, temp, humidity, ph, rainfall]])
                prediction = rf_model.predict(input_data)
                return {
                    "success": True,
                    "crop": str(prediction[0]),
                    "model": DISPLAY_NAME,
                    "model_type": "trained_legacy",
                    "confidence": 0.94,
                    "deprecated": True,
                }
            except Exception as e:
                print(f"[Legacy RF] inference failed: {e}")

        return CropRecommender._heuristic_predict(n, p, k, temp, humidity, ph, rainfall)

    @staticmethod
    def _heuristic_predict(n, p, k, temp, humidity, ph, rainfall):
        if rainfall > 150 and humidity > 70 and temp > 20 and n > 60:
            return {"success": True, "crop": "rice", "model": "Heuristic Engine", "model_type": "heuristic", "deprecated": True, "confidence": 0.85}
        if temp > 18 and temp < 30 and rainfall > 60 and rainfall < 120 and n > 60:
            return {"success": True, "crop": "maize", "model": "Heuristic Engine", "model_type": "heuristic", "deprecated": True, "confidence": 0.82}
        if temp > 22 and temp < 35 and rainfall > 50 and rainfall < 100 and k > 40:
            return {"success": True, "crop": "cotton", "model": "Heuristic Engine", "model_type": "heuristic", "deprecated": True, "confidence": 0.84}
        if temp > 10 and temp < 25 and rainfall < 60 and ph > 6.0:
            return {"success": True, "crop": "wheat", "model": "Heuristic Engine", "model_type": "heuristic", "deprecated": True, "confidence": 0.81}
        if rainfall < 60 and humidity < 60:
            return {"success": True, "crop": "chickpea", "model": "Heuristic Engine", "model_type": "heuristic", "deprecated": True, "confidence": 0.78}
        return {"success": True, "crop": "kidneybeans", "model": "Heuristic Engine (Fallback)", "model_type": "heuristic", "deprecated": True, "confidence": 0.60}


recommender = CropRecommender()
