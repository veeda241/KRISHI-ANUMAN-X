"""Per-zone digital twin snapshot."""


class ZoneState:
    def __init__(self, payload: dict):
        self.id = payload.get("id")
        self.name = payload.get("name")
        self.ndvi = payload.get("ndvi")
        self.health = payload.get("health")
        self.color = payload.get("color")
        self.area_hectares = payload.get("area_hectares")
        self.moisture = payload.get("moisture")
        self.last_irrigated = payload.get("last_irrigated")
        self.next_action = payload.get("next_action")

    def as_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "ndvi": self.ndvi,
            "health": self.health,
            "color": self.color,
            "area_hectares": self.area_hectares,
            "moisture": self.moisture,
            "last_irrigated": self.last_irrigated,
            "next_action": self.next_action,
        }

    def risk_level(self):
        if self.ndvi is None:
            return "unknown"
        if self.ndvi < 0.35:
            return "high"
        if self.ndvi < 0.5:
            return "medium"
        return "low"
