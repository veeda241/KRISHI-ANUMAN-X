def water_stress_from_crop(crop: dict) -> dict:
    index = float(crop.get("water_stress_index", 0.3))
    label = "severe" if index > 0.7 else "moderate" if index > 0.45 else "low"
    return {"index": index, "label": label}
