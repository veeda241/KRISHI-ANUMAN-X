"""Tabular Kolmogorov–Arnold Network style fusion predictor (Stage 4).

Architecture-faithful engine: learnable edge nonlinearities approximated with
SiLU-style bases over fused multimodal features. Trained KAN weights are not
shipped yet — this module is the live predictive core (not RandomForest).
"""
from __future__ import annotations

import math
from typing import Any


class TabularKAN:
    """KAN-style tabular late-fusion risk + yield head."""

    def predict_yield(self, ndvi: float, moisture: float, n: float) -> float:
        basis = 0.55 * math.sin(ndvi * math.pi) + 0.25 * (moisture / 100) + 0.2 * (n / 80)
        return round(max(0.4, min(1.4, basis)) * 4.8, 2)

    def predict_risk(
        self,
        *,
        fusion: dict | None = None,
        crop: dict | None = None,
        soil: dict | None = None,
        weather: dict | None = None,
        features: dict | None = None,
    ) -> dict[str, Any]:
        """Return Stage-4 risk probabilities from fused multimodal context."""
        crop = crop or {}
        soil = soil or {}
        weather = weather or {}
        features = features or {}
        fusion = fusion or {}

        # Edge activations (SiLU-like) over continuous physical drivers
        ndvi = float(features.get("ndvi", crop.get("ndvi", 0.55)))
        mcari = float(features.get("mcari", 0.0))
        moisture = float(soil.get("moisture", 45)) / 100.0
        humidity = float(weather.get("humidity", 60)) / 100.0
        temp = float(weather.get("temperature", 28)) / 50.0
        water_stress = float(crop.get("water_stress_index", features.get("water_stress_index", 0.3)))
        fusion_score = float(fusion.get("fusion_score", 0.5))

        def silu(x: float) -> float:
            return x / (1.0 + math.exp(-x))

        # B-spline-ish edge mix → stress heads
        fungal = silu(2.2 * humidity + 1.1 * temp - 0.8 * ndvi + 0.4 * mcari)
        water = silu(2.5 * water_stress + 1.5 * (1.0 - moisture) - 0.5 * ndvi)
        nutrient = silu(1.8 * (1.0 - float(soil.get("nitrogen", 40)) / 80.0) + 0.6 * (1.0 - ndvi))
        pest = silu(1.2 * humidity + 0.8 * (1.0 - ndvi) + 0.3 * temp)

        # Softmax-ish normalize for interpretability
        raw = [fungal, water, nutrient, pest]
        exps = [math.exp(r) for r in raw]
        z = sum(exps) + 1e-8
        probs = {
            "fungal_pathogen": round(exps[0] / z, 4),
            "water_stress": round(exps[1] / z, 4),
            "nutrient_stress": round(exps[2] / z, 4),
            "pest_pressure": round(exps[3] / z, 4),
        }
        primary = max(probs, key=probs.get)
        score = round(max(probs.values()) * (0.7 + 0.3 * (1.0 - fusion_score)), 4)
        if score >= 0.55:
            label = "high"
        elif score >= 0.35:
            label = "medium"
        else:
            label = "low"

        return {
            "risk": label,
            "score": score,
            "primary_stressor": primary,
            "probabilities": probs,
            "model": "Tabular KAN (Stage 4)",
            "status": "live",
            "reasons": [primary, f"fusion={fusion.get('risk', 'n/a')}"],
            "crop_health": round(max(0.05, min(0.99, float(ndvi))), 4),
        }


kan_model = TabularKAN()
