import random
from .spectral_indices import compute_indices


def analyze_msi(zone="North Field"):
    bands = {
        "nir": random.uniform(0.3, 0.9),
        "red": random.uniform(0.05, 0.3),
        "green": random.uniform(0.08, 0.25),
        "rededge": random.uniform(0.1, 0.4),
    }
    indices = {k: round(v, 3) for k, v in compute_indices(bands).items()}
    ndvi = indices.get("ndvi", 0.5)
    health = "excellent" if ndvi > 0.6 else "moderate" if ndvi > 0.35 else "stressed"
    return {"zone": zone, "bands": {k: round(v, 3) for k, v in bands.items()}, "indices": indices, "health": health}
