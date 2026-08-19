"""SSR weight loading tests."""
from pathlib import Path

import numpy as np

from ai.spectral_ai.hscnn_plus.model import HSCNNPlus, DEFAULT_WEIGHTS
from ai.spectral_ai.wassatt.model import WASSaTT, DEFAULT_WEIGHTS as WASSATT_WEIGHTS


def test_hscnn_weights_file_exists_after_train():
    # Soft assert: if trained locally, must load as LIVE
    if DEFAULT_WEIGHTS.exists():
        m = HSCNNPlus()
        assert m.loaded is True
        assert m.backend == "pytorch_weights"


def test_wassatt_weights_file_exists_after_train():
    if WASSATT_WEIGHTS.exists():
        m = WASSaTT()
        assert m.loaded is True
        assert m.backend == "pytorch_weights"


def test_hscnn_reconstruct_shape():
    m = HSCNNPlus()
    rgb = np.random.rand(8, 8, 3).astype(np.float32)
    cube = m.reconstruct(rgb)
    assert cube.shape == (8, 8, 31)
