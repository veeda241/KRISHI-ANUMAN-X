"""Multimodal late-fusion model with optional trained PyTorch weights.

Mirrors the HSCNN+ wrapper pattern in `ai/spectral_ai/hscnn_plus/model.py`:
- tries to load `weights/multimodal_fusion.pt`
- exposes `fuse(...)` returning the same dict shape as the demo engine
- honest `status()` so the pipeline registry can report LIVE / demo
"""
from __future__ import annotations

from pathlib import Path
from typing import Optional

import numpy as np

from .image_encoder import encode_image
from .soil_encoder import encode_soil_vec
from .spectral_encoder import encode_spectrum
from .weather_encoder import encode_weather_vec

WEIGHTS_DIR = Path(__file__).resolve().parent / "weights"
DEFAULT_WEIGHTS = WEIGHTS_DIR / "multimodal_fusion.pt"

EMBED_DIM = 32


class MultimodalFusion:
    """Late fusion of (image features, spectrum, weather, soil) → embedding + risk."""

    def __init__(self, weights_path: Optional[Path] = None, spectral_dim: int = 31):
        self.weights_path = Path(weights_path) if weights_path else DEFAULT_WEIGHTS
        self.spectral_dim = spectral_dim
        self.loaded = False
        self.backend = "handcrafted_fallback"
        self._torch_model = None
        self._try_load_torch()

    def _try_load_torch(self):
        try:
            import torch
            from .torch_net import LateFusionNet

            model = LateFusionNet(spectral_dim=self.spectral_dim, embed_dim=EMBED_DIM)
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
            self.backend = "handcrafted_fallback"

    @staticmethod
    def _to_tensor(vec, dim):
        import torch
        arr = np.asarray(vec, dtype=np.float32)
        if arr.shape[0] < dim:
            arr = np.concatenate([arr, np.zeros(dim - arr.shape[0], dtype=np.float32)])
        elif arr.shape[0] > dim:
            arr = arr[:dim]
        return torch.from_numpy(arr).unsqueeze(0)

    def _feature_vecs(self, crop, spectrum, weather, soil):
        crop_vec = encode_image(crop or {})
        spec_vec = encode_spectrum(spectrum or [])
        weather_vec = encode_weather_vec(weather or {})
        soil_vec = encode_soil_vec(soil or {})
        return crop_vec, spec_vec, weather_vec, soil_vec

    def fuse(
        self,
        crop: Optional[dict] = None,
        spectrum: Optional[list] = None,
        weather: Optional[dict] = None,
        soil: Optional[dict] = None,
    ) -> dict:
        """Return embedding + fusion_score + risk (low/medium/high).

        Always returns the legacy key set so callers (`backend/api/pipeline.py`,
        `backend/api/predictions.py`) keep working without changes.
        """
        crop_vec, spec_vec, weather_vec, soil_vec = self._feature_vecs(crop, spectrum, weather, soil)

        embedding: list[float]
        score: float
        risk: str
        status: str

        if self._torch_model is not None:
            try:
                import torch
                with torch.inference_mode():
                    crop_t = self._to_tensor(crop_vec, self._torch_model.crop_dim)
                    spec_t = self._to_tensor(spec_vec, self._torch_model.spectral_dim)
                    weather_t = self._to_tensor(weather_vec, self._torch_model.weather_dim)
                    soil_t = self._to_tensor(soil_vec, self._torch_model.soil_dim)
                    embed_t, logits_t = self._torch_model(crop_t, spec_t, weather_t, soil_t)
                    embedding_full = embed_t.squeeze(0).cpu().numpy().tolist()
                embedding = [round(v, 4) for v in embedding_full]
                logits = logits_t.squeeze(0).cpu().numpy()
                probs = _softmax(logits.tolist())
                idx = int(np.argmax(probs))
                score = round(float(np.mean(probs)), 4)
                risk = ["low", "medium", "high"][idx]
                status = "LIVE" if self.loaded else "ARCHITECTURE-DEMO"
            except Exception:
                embedding, score, risk, status = self._fallback(crop_vec, spec_vec, weather_vec, soil_vec)
        else:
            embedding, score, risk, status = self._fallback(crop_vec, spec_vec, weather_vec, soil_vec)

        return {
            "embedding": embedding,
            "fusion_score": score,
            "risk": risk,
            "status": status,
            "backend": self.backend,
        }

    def _fallback(self, crop_vec, spec_vec, weather_vec, soil_vec) -> tuple[list[float], float, str, str]:
        vec = list(crop_vec) + list(spec_vec) + list(weather_vec) + list(soil_vec)
        score = sum(vec) / max(len(vec), 1)
        risk = "high" if score < 0.35 else "medium" if score < 0.55 else "low"
        return [round(v, 4) for v in vec], round(score, 4), risk, "demo_engine"

    def status(self) -> dict:
        return {
            "name": "Multimodal Late Fusion",
            "loaded": self.loaded,
            "backend": self.backend,
            "weights_path": str(self.weights_path),
            "weights_exist": self.weights_path.exists(),
            "embed_dim": EMBED_DIM,
        }


def _softmax(xs):
    m = max(xs)
    exps = [pow(2.718281828459045, x - m) for x in xs]
    s = sum(exps) or 1.0
    return [e / s for e in exps]
