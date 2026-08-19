"""HSCNN+ style dense residual RGB → hyperspectral reconstruction (PyTorch)."""
from __future__ import annotations

from pathlib import Path

import numpy as np

WEIGHTS_DIR = Path(__file__).resolve().parent / "weights"
DEFAULT_WEIGHTS = WEIGHTS_DIR / "hscnn_plus.pt"


class HSCNNPlus:
    """RGB→31-band reconstructor with optional trained PyTorch weights."""

    def __init__(self, n_bands=31, weights_path=None):
        self.n_bands = n_bands
        self.weights_path = Path(weights_path) if weights_path else DEFAULT_WEIGHTS
        self.loaded = False
        self.backend = "basis_fallback"
        self._torch_model = None
        self.basis = self._default_basis()
        self._try_load_torch()

    def _default_basis(self):
        waves = np.linspace(400, 700, self.n_bands)
        r = np.exp(-0.5 * ((waves - 610) / 40) ** 2)
        g = np.exp(-0.5 * ((waves - 540) / 35) ** 2)
        b = np.exp(-0.5 * ((waves - 460) / 30) ** 2)
        return np.stack([b, g, r], axis=1).astype(np.float32)

    def _try_load_torch(self):
        try:
            import torch
            from .torch_net import HSCNNPlusNet

            model = HSCNNPlusNet(n_bands=self.n_bands)
            if self.weights_path.exists():
                try:
                    state = torch.load(self.weights_path, map_location="cpu", weights_only=True)
                except TypeError:
                    state = torch.load(self.weights_path, map_location="cpu")
                model.load_state_dict(state)
                self.loaded = True
                self.backend = "pytorch_weights"
            else:
                # Untrained net still preferred over pure basis once architecture is live
                self.loaded = False
                self.backend = "pytorch_untrained"
            model.eval()
            self._torch_model = model
        except Exception:
            self._torch_model = None
            self.loaded = False
            self.backend = "basis_fallback"

    def reconstruct(self, rgb: np.ndarray) -> np.ndarray:
        """rgb: (H, W, 3) in 0-1 → hsi: (H, W, n_bands)."""
        if self._torch_model is not None:
            try:
                import torch

                x = torch.from_numpy(np.asarray(rgb, dtype=np.float32)).permute(2, 0, 1).unsqueeze(0)
                with torch.inference_mode():
                    y = self._torch_model(x).squeeze(0).permute(1, 2, 0).cpu().numpy()
                return np.clip(y, 0, 1)
            except Exception:
                pass
        flat = rgb.reshape(-1, 3)
        hsi = flat @ self.basis.T
        return np.clip(hsi.reshape(*rgb.shape[:2], self.n_bands), 0, 1)

    def status(self) -> dict:
        return {
            "name": "HSCNN+",
            "loaded": self.loaded,
            "backend": self.backend,
            "weights_path": str(self.weights_path),
            "weights_exist": self.weights_path.exists(),
            "n_bands": self.n_bands,
        }
