"""Bi-LSTM-style 14-day weather encoding + NDVI trajectory forecast (PDF Stage 2b).

Public API delegates to `ai.temporal.model.CNNLSTMForecaster`, which loads
trained PyTorch weights when present and falls back to the handcrafted
`cnn_lstm.py` + `temporal_transformer.py` engines otherwise.
"""
from .model import CNNLSTMForecaster

_forecaster: CNNLSTMForecaster | None = None


def _get() -> CNNLSTMForecaster:
    global _forecaster
    if _forecaster is None:
        _forecaster = CNNLSTMForecaster()
    return _forecaster


def encode_weather_bilstm(history, weather=None):
    return _get().encode_weather_bilstm(history, weather)


def forecast_ndvi(history, horizon=7, weather=None):
    return _get().forecast_ndvi(history, horizon=horizon, weather=weather)


def cnn_lstm_status() -> dict:
    return _get().status()


def reload_forecaster() -> None:
    """Re-instantiate the wrapper (e.g. after a fresh train run)."""
    global _forecaster
    _forecaster = CNNLSTMForecaster()
