"""Soil nutrient and moisture service backed by the farm digital twin."""
from digital_twin.state_updater import twin


class SoilService:
    def current(self):
        return twin.soil()

    def nutrient_status(self, soil=None):
        soil = soil or self.current()
        n, p, k = soil.get("nitrogen", 0), soil.get("phosphorus", 0), soil.get("potassium", 0)
        return {
            "npk": {"N": n, "P": p, "K": k},
            "ph": soil.get("ph"),
            "moisture": soil.get("moisture"),
            "organic_carbon": soil.get("organic_carbon"),
            "deficiencies": [
                name
                for name, value, threshold in (
                    ("nitrogen", n, 25),
                    ("phosphorus", p, 15),
                    ("potassium", k, 20),
                )
                if value < threshold
            ],
        }


soil_service = SoilService()
