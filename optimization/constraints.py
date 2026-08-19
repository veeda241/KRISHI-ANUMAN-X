def is_feasible(result: dict) -> bool:
    if result.get("leaching_risk") == "high":
        return False
    if result.get("cost_inr", 0) > 25000:
        return False
    return True
