"""Rolling crop-health history for a farm digital twin."""
from collections import deque
from datetime import datetime


class HealthHistory:
    def __init__(self, maxlen=240):
        self._points = deque(maxlen=maxlen)

    def record(self, crop: dict):
        self._points.append({
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "ndvi": crop.get("ndvi"),
            "ndre": crop.get("ndre"),
            "lai": crop.get("lai"),
            "water_stress_index": crop.get("water_stress_index"),
            "overall_health": crop.get("overall_health"),
        })

    def recent(self, n=48):
        return list(self._points)[-n:]
