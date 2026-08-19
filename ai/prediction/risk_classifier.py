def classify_risk(crop=None, soil=None, weather=None) -> dict:
    crop = crop or {}
    soil = soil or {}
    weather = weather or {}
    score = 0.0
    reasons = []
    ndvi = crop.get("ndvi", 0.6)
    if ndvi < 0.35:
        score += 0.4
        reasons.append("low_ndvi")
    if soil.get("moisture", 50) < 25:
        score += 0.25
        reasons.append("drought")
    if weather.get("temperature", 28) > 38:
        score += 0.2
        reasons.append("heat")
    if crop.get("water_stress_index", 0.3) > 0.6:
        score += 0.15
        reasons.append("water_stress")
    label = "high" if score >= 0.5 else "medium" if score >= 0.25 else "low"
    return {"risk": label, "score": round(min(score, 1.0), 2), "reasons": reasons}
