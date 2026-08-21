"""CNN-LSTM temporal model with optional trained PyTorch weights.

Loads `weights/cnn_lstm.pt` when available; otherwise falls back to the
handcrafted `cnn_lstm.py` + `temporal_transformer.py` demo engines.
Mirrors the `HSCNNPlus` wrapper pattern in `ai/spectral_ai/`.
"""
from __future__ import annotations

from pathlib import Path
from typing import Optional

import numpy as np

from .cnn_lstm import encode_sequence
from .temporal_transformer import attend

WEIGHTS_DIR = Path(__file__).resolve().parent / "weights"
DEFAULT_WEIGHTS = WEIGHTS_DIR / "cnn_lstm.pt"

SEQ_LEN = 14
IN_CHANNELS = 5


class CNNLSTMForecaster:
    """CNN + Bi-LSTM over a 14-step (temp, humidity, precip, leaf_wetness, ndvi) window."""

    def __init__(self, weights_path: Optional[Path] = None):
        self.weights_path = Path(weights_path) if weights_path else DEFAULT_WEIGHTS
        self.loaded = False
        self.backend = "handcrafted_fallback"
        self._torch_model = None
        self._try_load_torch()

    def _try_load_torch(self):
        try:
            import torch
            from .torch_net import CNNLSTMNet

            model = CNNLSTMNet()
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
    def _build_matrix(history, weather=None) -> np.ndarray:
        """Build (T, 5) matrix in [temp/50, humidity/100, precip/20, leaf_wetness, ndvi]."""
        seq: list[list[float]] = []
        if history:
            for point in history[-SEQ_LEN:]:
                if not isinstance(point, dict):
                    continue
                temp = float(point.get("temperature", 28))
                humidity = float(point.get("humidity", 65))
                precip = float(point.get("rainfall", point.get("rain", 0)) or 0)
                ndvi = float(point.get("ndvi", 0.6))
                wetness = min(1.0, (humidity / 100.0) * 0.7 + (0.3 if precip > 0 else 0.0))
                seq.append([
                    max(0.0, min(1.5, temp / 50.0)),
                    max(0.0, min(1.2, humidity / 100.0)),
                    max(0.0, min(2.0, precip / 20.0)),
                    max(0.0, min(1.0, wetness)),
                    max(0.0, min(1.0, ndvi)),
                ])
        while len(seq) < SEQ_LEN:
            w = weather or {}
            t = float(w.get("temperature", 28)) / 50.0
            h = float(w.get("humidity", 65)) / 100.0
            p = float(w.get("rainfall", 0) or 0) / 20.0
            seq.insert(0, [max(0, min(1.5, t)), max(0, min(1.2, h)), max(0, min(2.0, p)), 0.4, 0.6])
        return np.asarray(seq[-SEQ_LEN:], dtype=np.float32)

    def encode_weather_bilstm(self, history, weather=None) -> dict:
        mat = self._build_matrix(history, weather)
        embedding, status = self._embed(mat)
        temps = mat[:, 0] * 50.0
        hums = mat[:, 1] * 100.0
        wet = mat[:, 3]
        return {
            "model": "Bi-LSTM (14-day weather)" + (" · CNN-LSTM" if self.loaded else " · demo"),
            "status": "LIVE" if self.loaded else "ARCHITECTURE-DEMO",
            "sequence_len": int(mat.shape[0]),
            "channels": ["temperature", "humidity", "precipitation", "leaf_wetness", "ndvi"],
            "embedding": embedding,
            "stats": {
                "temp_mean": round(float(temps.mean()), 2),
                "humidity_mean": round(float(hums.mean()), 2),
                "leaf_wetness_mean": round(float(wet.mean()), 3),
            },
            "backend": self.backend,
        }

    def forecast_ndvi(self, history, horizon: int = 7, weather=None) -> dict:
        mat = self._build_matrix(history, weather)
        ndvi_series = mat[:, 4].tolist()
        encoded = encode_sequence(ndvi_series)

        forecast, status = self._forecast(mat, horizon)
        bilstm = self.encode_weather_bilstm(history, weather)

        return {
            "history_stats": encoded,
            "forecast": forecast,
            "horizon_days": horizon,
            "bilstm": bilstm,
            "model": "Bi-LSTM + Temporal Attention" + (" · CNN-LSTM" if self.loaded else " · demo"),
            "status": "LIVE" if self.loaded else "ARCHITECTURE-DEMO",
            "backend": self.backend,
        }

    def _embed(self, mat: np.ndarray) -> tuple[list[float], str]:
        if self._torch_model is None:
            return self._embed_fallback(mat), "demo_engine"
        try:
            import torch
            x = torch.from_numpy(mat).unsqueeze(0)
            with torch.inference_mode():
                embed_t, _ = self._torch_model(x)
            emb = embed_t.squeeze(0).cpu().numpy().tolist()
            return [round(v, 4) for v in emb], ("LIVE" if self.loaded else "ARCHITECTURE-DEMO")
        except Exception:
            return self._embed_fallback(mat), "demo_engine"

    def _forecast(self, mat: np.ndarray, horizon: int) -> tuple[list[float], str]:
        if self._torch_model is None:
            return attend(mat[:, 4].tolist(), horizon=horizon), "demo_engine"
        try:
            import torch
            x = torch.from_numpy(mat).unsqueeze(0)
            with torch.inference_mode():
                _, fc_t = self._torch_model(x)
            fc = fc_t.squeeze(0).cpu().numpy().tolist()
            if horizon != len(fc):
                fc = (fc * (horizon / len(fc)))[:horizon] if len(fc) > 0 else []
                if len(fc) < horizon:
                    last = fc[-1] if fc else 0.5
                    fc = fc + [last] * (horizon - len(fc))
            return [round(max(0.0, min(1.0, v)), 4) for v in fc], ("LIVE" if self.loaded else "ARCHITECTURE-DEMO")
        except Exception:
            return attend(mat[:, 4].tolist(), horizon=horizon), "demo_engine"

    @staticmethod
    def _embed_fallback(mat: np.ndarray) -> list[float]:
        temps = mat[:, 0] * 50.0
        hums = mat[:, 1] * 100.0
        wet = mat[:, 3]
        forward = encode_sequence(hums.tolist())
        reverse = encode_sequence(hums.tolist()[::-1])
        return [
            round(float(temps.mean() / 50.0), 4),
            round(float(hums.mean() / 100.0), 4),
            round(float(wet.mean()), 4),
            forward.get("trend", 0.0),
            reverse.get("trend", 0.0),
            forward.get("volatility", 0.0),
        ]

    def status(self) -> dict:
        return {
            "name": "CNN-LSTM (Bi-LSTM 14-day weather)",
            "loaded": self.loaded,
            "backend": self.backend,
            "weights_path": str(self.weights_path),
            "weights_exist": self.weights_path.exists(),
            "seq_len": SEQ_LEN,
            "in_channels": IN_CHANNELS,
        }
