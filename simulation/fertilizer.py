def simulate_fertilizer(zone: dict, fertilizer_kg_ha: float = 40.0) -> dict:
    ndvi = min(0.9, zone.get("ndvi", 0.5) + fertilizer_kg_ha / 400)
    return {
        "scenario": "fertilizer",
        "fertilizer_kg_ha": fertilizer_kg_ha,
        "projected_ndvi": round(ndvi, 3),
        "yield_delta_pct": 4.2,
        "cost_inr": round(fertilizer_kg_ha * zone.get("area_hectares", 1) * 32, 0),
        "leaching_risk": "high" if fertilizer_kg_ha > 80 else "low",
    }
