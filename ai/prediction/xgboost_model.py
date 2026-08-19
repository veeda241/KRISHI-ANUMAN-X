"""
Optional XGBoost-shaped tabular slot (PDF directory: prediction = KAN, XGBoost).

Live Stage-4 risk uses Tabular KAN in kan_model.py.
This module is a placeholder booster interface for future trained weights —
it does NOT load AgriSens RandomForest.
"""
from ai.prediction.kan_model import kan_model


class XGBoostStub:
    """Thin stub so the package layout matches the architecture diagram."""

    DISPLAY_NAME = "XGBoost (optional tabular booster)"
    MODEL_LOADED = False

    def predict_risk_boost(self, base_risk: float, fusion_score: float = 0.5) -> float:
        """Identity boost until real booster weights are trained."""
        return round(max(0.0, min(1.0, 0.85 * base_risk + 0.15 * (1.0 - fusion_score))), 4)


xgboost_model = XGBoostStub()
MODEL_LOADED = False
DISPLAY_NAME = XGBoostStub.DISPLAY_NAME
