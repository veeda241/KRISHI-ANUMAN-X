def detect_conflicts(advisories: list) -> list:
    conflicts = []
    cats = [a.get("category", "") for a in advisories]
    if "Drought Stress" in cats and "Over-Irrigation" in cats:
        conflicts.append("drought_vs_overirrigation")
    if "Spray Window" in cats and "Wind Damage Risk" in cats:
        conflicts.append("spray_vs_wind")
    return conflicts
