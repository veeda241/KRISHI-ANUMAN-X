def nutrient_stress_from_soil(soil: dict) -> dict:
    flags = []
    if soil.get("nitrogen", 40) < 25:
        flags.append("N")
    if soil.get("phosphorus", 25) < 15:
        flags.append("P")
    if soil.get("potassium", 35) < 20:
        flags.append("K")
    return {"deficient": flags, "severity": "high" if len(flags) >= 2 else "medium" if flags else "low"}
