def simulate_treatment(zone: dict, treatment: str = "ipm") -> dict:
    recovery = 0.08 if treatment == "ipm" else 0.05
    return {
        "scenario": "treatment",
        "treatment": treatment,
        "projected_ndvi": round(min(0.9, zone.get("ndvi", 0.5) + recovery), 3),
        "yield_delta_pct": 3.5,
        "cost_inr": 850 if treatment == "ipm" else 1400,
        "residue_risk": "low" if treatment == "ipm" else "medium",
    }
