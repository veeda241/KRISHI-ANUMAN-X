"""Satellite / MSI scene metadata. Uses simulated scenes until a provider key is set."""
from datetime import datetime, timedelta


class SatelliteService:
    def latest_scene(self, lat=None, lon=None):
        return {
            "provider": "sentinel-2-simulated",
            "acquired_at": (datetime.utcnow() - timedelta(days=3)).isoformat() + "Z",
            "cloud_cover": 8.4,
            "bands": ["B02", "B03", "B04", "B05", "B08", "B11"],
            "resolution_m": 10,
            "lat": lat,
            "lon": lon,
            "tile": "T43PGQ",
        }

    def ndvi_tile(self, zone_id: str):
        return {
            "zone_id": zone_id,
            "index": "NDVI",
            "mean": 0.62,
            "min": 0.21,
            "max": 0.84,
            "source": self.latest_scene(),
        }


satellite_service = SatelliteService()
