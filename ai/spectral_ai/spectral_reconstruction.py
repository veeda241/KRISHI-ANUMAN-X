"""Higher-level reconstruction helpers for API / notebooks."""
import numpy as np
from .rgb_to_hsi import rgb_to_hsi


WAVELENGTHS_NM = list(range(400, 710, 10))


def reconstruct_spectrum(rgb: np.ndarray, method: str = "hscnn_plus") -> dict:
    from .rgb_to_hsi import spectral_engine_status

    cube = rgb_to_hsi(rgb, method=method)
    mean_spectrum = cube.reshape(-1, cube.shape[-1]).mean(axis=0).tolist()
    eng = spectral_engine_status(method)
    return {
        "method": method,
        "shape": list(cube.shape),
        "wavelengths_nm": WAVELENGTHS_NM[: cube.shape[-1]],
        "mean_spectrum": [round(v, 4) for v in mean_spectrum],
        "cube_preview": cube[:: max(cube.shape[0] // 8, 1), :: max(cube.shape[1] // 8, 1)].tolist(),
        "engine": eng,
    }
