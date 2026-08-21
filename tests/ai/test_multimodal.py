"""Smoke tests for the multimodal late-fusion model."""
from __future__ import annotations

import numpy as np
import pytest

torch = pytest.importorskip("torch")

from ai.multimodal.fusion import fuse_modalities, multimodal_status
from ai.multimodal.model import DEFAULT_WEIGHTS, MultimodalFusion
from ai.multimodal.torch_net import (
    CROP_DIM,
    SOIL_DIM,
    SPECTRAL_DIM,
    WEATHER_DIM,
    LateFusionNet,
    risk_label_from_features,
)


def test_late_fusion_net_forward_shape():
    net = LateFusionNet()
    net.eval()
    crop = torch.randn(2, CROP_DIM)
    spec = torch.randn(2, SPECTRAL_DIM)
    weather = torch.randn(2, WEATHER_DIM)
    soil = torch.randn(2, SOIL_DIM)
    with torch.no_grad():
        embed, logits = net(crop, spec, weather, soil)
    assert embed.shape == (2, 32)
    assert logits.shape == (2, 3)


def test_late_fusion_net_finite_outputs():
    net = LateFusionNet()
    crop = torch.rand(4, CROP_DIM)
    spec = torch.rand(4, SPECTRAL_DIM)
    weather = torch.rand(4, WEATHER_DIM)
    soil = torch.rand(4, SOIL_DIM)
    with torch.no_grad():
        embed, logits = net(crop, spec, weather, soil)
    assert torch.isfinite(embed).all()
    assert torch.isfinite(logits).all()


def test_fuse_modalities_returns_dict_with_expected_keys():
    out = fuse_modalities(
        crop={"ndvi": 0.6, "ndre": 0.4, "lai": 3.0},
        spectrum=[0.4] * 31,
        weather={"temperature": 28, "humidity": 65, "rainfall": 1.0, "wind_speed": 2},
        soil={"nitrogen": 40, "phosphorus": 25, "potassium": 35, "ph": 6.5, "moisture": 45},
    )
    assert "embedding" in out
    assert "fusion_score" in out
    assert "risk" in out
    assert out["risk"] in {"low", "medium", "high"}
    assert isinstance(out["embedding"], list)
    assert all(isinstance(v, float) for v in out["embedding"])


def test_fuse_modalities_handles_empty_inputs():
    out = fuse_modalities()
    assert out["risk"] in {"low", "medium", "high"}
    assert out["embedding"]


def test_multimodal_status_shape():
    st = multimodal_status()
    assert {"name", "loaded", "backend", "weights_path", "weights_exist", "embed_dim"} <= set(st)


def test_weights_file_loads_when_present():
    if DEFAULT_WEIGHTS.exists():
        m = MultimodalFusion()
        assert m.loaded is True
        assert m.backend == "pytorch_weights"


def test_risk_label_rule_extremes():
    healthy = (np.array([0.85, 0.7, 0.9]), np.array([0, 0, 0, 0, 0, 0.35, 1]), np.zeros(10))
    stressed = (np.array([0.2, 0.1, 0.3]), np.array([0.6, 0.7, 0, 0, 1.0, 1.0, 0]), np.array([0,0,0,0,0,0,0,0,1,1]))
    assert risk_label_from_features(*healthy) == 0
    assert risk_label_from_features(*stressed) == 2
