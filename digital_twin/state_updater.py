"""Keeps the live farm digital twin in sync with sensors, weather, and zones."""
from .farm_state import simulator
from .zone_state import ZoneState
from .health_history import HealthHistory
from .risk_history import RiskHistory


class FarmTwin:
    def __init__(self):
        self.simulator = simulator
        self.health_history = HealthHistory()
        self.risk_history = RiskHistory()
        self.farm = {
            "id": "farm_demo_01",
            "name": "Krishi Anuman Demo Farm",
            "crop": "rice",
            "area_hectares": 42.5,
            "lat": 17.385,
            "lon": 78.4867,
        }

    def apply_prediction(self, *, zone_id: str | None, crop_feats: dict, risk: dict, features: dict, soil: dict, weather: dict):
        """Update twin histories from Stage-4/5 pipeline outputs (zone-wise snapshot)."""
        crop_record = {
            **(self.crop() or {}),
            **(crop_feats or {}),
            "ndvi": features.get("ndvi", crop_feats.get("ndvi")),
            "water_stress_index": crop_feats.get("water_stress_index"),
            "disease_risk": (risk.get("probabilities") or {}).get("fungal_pathogen"),
            "pest_risk": (risk.get("probabilities") or {}).get("pest_pressure"),
            "nutrient_stress": (risk.get("probabilities") or {}).get("nutrient_stress"),
            "kan_risk": risk.get("risk"),
            "kan_score": risk.get("score"),
            "primary_stressor": risk.get("primary_stressor"),
        }
        self.health_history.record(crop_record)
        alert_type = "critical" if risk.get("risk") == "high" else "warning" if risk.get("risk") == "medium" else "info"
        self.risk_history.record([
            {
                "type": alert_type,
                "title": f"KAN {risk.get('risk', 'unknown')} risk",
                "message": f"Primary stressor: {risk.get('primary_stressor')}",
                "zone_id": zone_id,
            }
        ])
        snap = self.snapshot()
        zone = next(
            (z for z in snap["zones"] if z["id"] == zone_id),
            snap["zones"][0] if snap["zones"] else {"id": zone_id or "zone_A"},
        )
        return {
            "farm": snap["farm"],
            "kpis": snap["kpis"],
            "zone": {
                **zone,
                "ndvi": features.get("ndvi", zone.get("ndvi")),
                "spectral": features,
                "disease_risk": crop_record.get("disease_risk"),
                "pest_risk": crop_record.get("pest_risk"),
                "water_stress": crop_record.get("water_stress_index"),
            },
            "soil": soil or snap["soil"],
            "weather": weather or snap["weather"],
            "crop": crop_record,
            "health_history_len": len(self.health_history.recent(1000)),
            "risk_history_len": len(self.risk_history.recent(1000)),
            "updated_from": "pipeline_stage_4_5",
        }

    def refresh(self):
        crop = self.simulator.get_crop_health()
        alerts = self.simulator.get_alerts()
        self.health_history.record(crop)
        self.risk_history.record(alerts)
        return self.snapshot()

    def soil(self):
        return self.simulator.get_soil_data()

    def weather(self):
        return self.simulator.get_weather_data()

    def crop(self):
        return self.simulator.get_crop_health()

    def alerts(self):
        return self.simulator.get_alerts()

    def zones(self):
        return [ZoneState(z).as_dict() for z in self.simulator.get_field_zones()]

    def historical(self, hours=24):
        return self.simulator.get_historical_data(hours=hours)

    def snapshot(self):
        soil = self.soil()
        weather = self.weather()
        crop = self.crop()
        alerts = self.alerts()
        zones = self.zones()
        kpis = {
            "total_area": sum(z["area_hectares"] for z in zones),
            "avg_ndvi": round(sum(z["ndvi"] for z in zones) / max(len(zones), 1), 2),
            "active_alerts": len([a for a in alerts if a["type"] in ["critical", "warning"]]),
            "zones_monitored": len(zones),
            "water_saved": f"{round(sum(z['moisture'] for z in zones) / max(len(zones), 1) * 0.3, 1)}%",
            "crop_health_score": round(sum(z["ndvi"] for z in zones) / max(len(zones), 1) * 100, 0),
        }
        return {
            "farm": self.farm,
            "soil": soil,
            "weather": weather,
            "crop": crop,
            "alerts": alerts,
            "zones": zones,
            "kpis": kpis,
        }


twin = FarmTwin()
