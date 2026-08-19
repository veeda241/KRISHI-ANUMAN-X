from ai.feature_engineering.ndvi import ndvi
from ai.feature_engineering.ndre import ndre
from ai.feature_engineering.ndwi import ndwi


def compute_indices(bands: dict) -> dict:
    out = {}
    if "nir" in bands and "red" in bands:
        out["ndvi"] = float(ndvi(bands["nir"], bands["red"]))
    if "nir" in bands and "rededge" in bands:
        out["ndre"] = float(ndre(bands["nir"], bands["rededge"]))
    if "green" in bands and "nir" in bands:
        out["ndwi"] = float(ndwi(bands["green"], bands["nir"]))
    return out
