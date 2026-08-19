def simulate_irrigation(zone: dict, water_mm: float = 20.0) -> dict:
    moisture = min(95, zone.get("moisture", 40) + water_mm * 1.4)
    ndvi = min(0.92, zone.get("ndvi", 0.5) + 0.04)
    return {
        "scenario": "irrigation",
        "water_mm": water_mm,
        "projected_moisture": round(moisture, 1),
        "projected_ndvi": round(ndvi, 3),
        "yield_delta_pct": 6.5 if zone.get("moisture", 40) < 30 else 2.0,
        "cost_inr": round(water_mm * zone.get("area_hectares", 1) * 18, 0),
    }
