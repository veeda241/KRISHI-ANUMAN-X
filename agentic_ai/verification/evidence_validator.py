def validate_evidence(advisory: dict, soil=None, weather=None) -> bool:
    category = advisory.get("category", "")
    if category == "Drought Stress" and soil and soil.get("moisture", 50) >= 25:
        return False
    if category == "Heat Emergency" and weather and weather.get("temperature", 25) <= 40:
        return False
    return True
