from .image_encoder import encode_image
from .spectral_encoder import encode_spectrum
from .weather_encoder import encode_weather_vec
from .soil_encoder import encode_soil_vec


def fuse_modalities(crop=None, spectrum=None, weather=None, soil=None) -> dict:
    vec = []
    vec += encode_image(crop or {})
    vec += encode_spectrum(spectrum or [])
    vec += encode_weather_vec(weather or {})
    vec += encode_soil_vec(soil or {})
    score = sum(vec) / max(len(vec), 1)
    return {
        "embedding": [round(v, 4) for v in vec],
        "fusion_score": round(score, 4),
        "risk": "high" if score < 0.35 else "medium" if score < 0.55 else "low",
    }
