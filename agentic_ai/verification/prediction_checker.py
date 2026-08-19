def check_prediction(prediction: dict) -> dict:
    confidence = float(prediction.get("confidence", 0) or 0)
    ok = confidence >= 0.75 and bool(prediction.get("success", True))
    return {"ok": ok, "confidence": confidence, "reason": "confidence_threshold" if ok else "low_confidence"}
