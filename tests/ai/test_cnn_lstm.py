"""Smoke tests for the CNN-BiLSTM temporal model."""
from __future__ import annotations

import numpy as np
import pytest

torch = pytest.importorskip("torch")

from ai.temporal.forecasting import cnn_lstm_status, encode_weather_bilstm, forecast_ndvi
from ai.temporal.model import DEFAULT_WEIGHTS, CNNLSTMForecaster
from ai.temporal.torch_net import (
    EMBED_DIM,
    FORECAST_HORIZON,
    IN_CHANNELS,
    SEQ_LEN,
    CNNLSTMNet,
)


def _sample_history():
    return [
        {"temperature": 28 + i * 0.2, "humidity": 60 + i, "rainfall": 1.5, "ndvi": 0.55 + i * 0.01}
        for i in range(20)
    ]


def test_cnn_lstm_net_forward_shape():
    net = CNNLSTMNet()
    net.eval()
    x = torch.rand(2, SEQ_LEN, IN_CHANNELS)
    with torch.no_grad():
        embed, forecast = net(x)
    assert embed.shape == (2, EMBED_DIM)
    assert forecast.shape == (2, FORECAST_HORIZON)


def test_cnn_lstm_net_finite_outputs():
    net = CNNLSTMNet()
    x = torch.rand(4, SEQ_LEN, IN_CHANNELS)
    with torch.no_grad():
        embed, forecast = net(x)
    assert torch.isfinite(embed).all()
    assert torch.isfinite(forecast).all()
    assert (forecast >= 0).all() and (forecast <= 1).all()


def test_encode_weather_bilstm_shape_and_keys():
    out = encode_weather_bilstm(_sample_history(), weather={"temperature": 30, "humidity": 70})
    assert "embedding" in out
    assert len(out["embedding"]) == EMBED_DIM
    assert out["sequence_len"] == SEQ_LEN
    assert out["channels"] == ["temperature", "humidity", "precipitation", "leaf_wetness", "ndvi"]
    assert out["status"] in {"LIVE", "ARCHITECTURE-DEMO"}


def test_encode_weather_bilstm_handles_empty_history():
    out = encode_weather_bilstm([], weather={"temperature": 28, "humidity": 65})
    assert len(out["embedding"]) == EMBED_DIM
    assert out["sequence_len"] == SEQ_LEN


def test_forecast_ndvi_returns_horizon_points():
    out = forecast_ndvi(_sample_history(), horizon=7)
    assert out["horizon_days"] == 7
    assert len(out["forecast"]) == 7
    assert all(0 <= v <= 1 for v in out["forecast"])
    assert "bilstm" in out


def test_cnn_lstm_status_shape():
    st = cnn_lstm_status()
    assert {"name", "loaded", "backend", "weights_path", "weights_exist", "seq_len", "in_channels"} <= set(st)


def test_weights_file_loads_when_present():
    if DEFAULT_WEIGHTS.exists():
        m = CNNLSTMForecaster()
        assert m.loaded is True
        assert m.backend == "pytorch_weights"


def test_build_matrix_pads_to_seq_len():
    mat = CNNLSTMForecaster._build_matrix([{"temperature": 28, "humidity": 65, "rainfall": 0, "ndvi": 0.6}])
    assert mat.shape == (SEQ_LEN, IN_CHANNELS)
    assert (mat >= 0).all()
