def score(result: dict) -> float:
    yield_gain = result.get("yield_delta_pct", 0)
    cost = max(result.get("cost_inr", 0), 1)
    return (yield_gain * 1200) - (cost * 0.15)
