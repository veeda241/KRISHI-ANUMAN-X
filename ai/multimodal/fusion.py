"""Public multimodal late-fusion entry point.

Delegates to `ai.multimodal.model.MultimodalFusion` which loads trained
PyTorch weights when available, otherwise runs the handcrafted demo
engine. The returned dict is a superset of the original 15-dim shape
(trained model returns `embed_dim=32`), so existing callers continue to
work and gain an honest `status` / `backend` field.
"""
from __future__ import annotations

from typing import Optional

from .image_encoder import encode_image
from .model import MultimodalFusion
from .soil_encoder import encode_soil_vec
from .spectral_encoder import encode_spectrum
from .weather_encoder import encode_weather_vec

_fuser: Optional[MultimodalFusion] = None


def _get_fuser() -> MultimodalFusion:
    global _fuser
    if _fuser is None:
        _fuser = MultimodalFusion()
    return _fuser


def fuse_modalities(crop=None, spectrum=None, weather=None, soil=None) -> dict:
    return _get_fuser().fuse(
        crop=crop,
        spectrum=spectrum,
        weather=weather,
        soil=soil,
    )


def multimodal_status() -> dict:
    return _get_fuser().status()


def reload_fuser() -> None:
    """Re-instantiate the wrapper (e.g. after a fresh train run)."""
    global _fuser
    _fuser = MultimodalFusion()
