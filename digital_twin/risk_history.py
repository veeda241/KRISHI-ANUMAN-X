"""Rolling risk / alert history for a farm digital twin."""
from collections import deque
from datetime import datetime


class RiskHistory:
    def __init__(self, maxlen=200):
        self._events = deque(maxlen=maxlen)

    def record(self, alerts: list):
        self._events.append({
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "count": len(alerts),
            "critical": len([a for a in alerts if a.get("type") == "critical"]),
            "alerts": alerts,
        })

    def recent(self, n=20):
        return list(self._events)[-n:]
