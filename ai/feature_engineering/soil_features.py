"""Encode soil observations into model-ready features."""


def encode_soil(soil: dict) -> dict:
    n = float(soil.get("nitrogen", 40))
    p = float(soil.get("phosphorus", 25))
    k = float(soil.get("potassium", 35))
    ph = float(soil.get("ph", 6.5))
    moisture = float(soil.get("moisture", 45))
    return {
        "n": n,
        "p": p,
        "k": k,
        "ph": ph,
        "moisture": moisture,
        "npk_balance": (n + p + k) / 3,
        "acidic": 1.0 if ph < 5.5 else 0.0,
        "alkaline": 1.0 if ph > 8.0 else 0.0,
        "drought": 1.0 if moisture < 25 else 0.0,
        "waterlogged": 1.0 if moisture > 80 else 0.0,
    }
