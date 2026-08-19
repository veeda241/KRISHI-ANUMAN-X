"""Public RGB → HSI entry point used by the spectral API."""
import numpy as np
from .hscnn_plus.model import HSCNNPlus
from .wassatt.model import WASSaTT

_hscnn = HSCNNPlus()
_wassatt = WASSaTT()


def rgb_to_hsi(rgb: np.ndarray, method: str = "hscnn_plus") -> np.ndarray:
    if rgb.dtype != np.float32 and rgb.max() > 1:
        rgb = rgb.astype(np.float32) / 255.0
    if method == "wassatt":
        return _wassatt.reconstruct(rgb)
    return _hscnn.reconstruct(rgb)


def spectral_engine_status(method: str = "hscnn_plus") -> dict:
    if method == "wassatt":
        return _wassatt.status()
    return _hscnn.status()


def reload_engines():
    global _hscnn, _wassatt
    _hscnn = HSCNNPlus()
    _wassatt = WASSaTT()
