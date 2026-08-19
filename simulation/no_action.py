def simulate_no_action(zone: dict) -> dict:
    ndvi = max(0.15, zone.get("ndvi", 0.5) - 0.06)
    return {
        "scenario": "no_action",
        "projected_ndvi": round(ndvi, 3),
        "yield_delta_pct": -8.0 if zone.get("ndvi", 0.5) < 0.45 else -2.0,
        "cost_inr": 0,
        "risk": "high" if zone.get("ndvi", 0.5) < 0.4 else "medium",
    }
