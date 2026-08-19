"""WASSaTT-style spectral attention reconstruction (PyTorch)."""
from __future__ import annotations

from pathlib import Path

import numpy as np

WEIGHTS_DIR = Path(__file__).resolve().parent / "weights"
DEFAULT_WEIGHTS = WEIGHTS_DIR / "wassatt.pt"


class WASSaTT:
    def __init__(self, n_bands=31, weights_path=None):
        self.n_bands = n_bands
        self.weights_path = Path(weights_path) if weights_path else DEFAULT_WEIGHTS
        self.loaded = False
        self.backend = "heuristic_fallback"
        self._torch_model = None
        self._try_load_torch()

    def _try_load_torch(self):
        try:
            import torch
            from .torch_net import WASSaTTNet

            model = WASSaTTNet(n_bands=self.n_bands)
            if self.weights_path.exists():
                try:
                    state = torch.load(self.weights_path, map_location="cpu", weights_only=True)
                except TypeError:
                    state = torch.load(self.weights_path, map_location="cpu")
                model.load_state_dict(state)
                self.loaded = True
                self.backend = "pytorch_weights"
            else:
                self.loaded = False
                self.backend = "pytorch_untrained"
            model.eval()
            self._torch_model = model
        except Exception:
            self._torch_model = None
            self.loaded = False
            self.backend = "heuristic_fallback"

    def reconstruct(self, rgb: np.ndarray) -> np.ndarray:
        if self._torch_model is not None:
            try:
                import torch

                x = torch.from_numpy(np.asarray(rgb, dtype=np.float32)).permute(2, 0, 1).unsqueeze(0)
                with torch.inference_mode():
                    y = self._torch_model(x).squeeze(0).permute(1, 2, 0).cpu().numpy()
                return np.clip(y, 0, 1)
            except Exception:
                pass
        weights = np.linspace(0.4, 1.0, self.n_bands).reshape(1, 1, -1)
        gray = rgb.mean(axis=2, keepdims=True)
        base = 0.65 * rgb.mean(axis=2, keepdims=True) + 0.35 * gray
        cube = np.repeat(base, self.n_bands, axis=2) * weights
        cube[..., :10] = cube[..., :10] * 0.85 + rgb[..., 2:3] * 0.15
        cube[..., 10:20] = cube[..., 10:20] * 0.85 + rgb[..., 1:2] * 0.15
        cube[..., 20:] = cube[..., 20:] * 0.85 + rgb[..., 0:1] * 0.15
        return np.clip(cube, 0, 1)

    def status(self) -> dict:
        return {
            "name": "WASSaTT",
            "loaded": self.loaded,
            "backend": self.backend,
            "weights_path": str(self.weights_path),
            "weights_exist": self.weights_path.exists(),
            "n_bands": self.n_bands,
        }
