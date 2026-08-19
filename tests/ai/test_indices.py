from ai.feature_engineering.ndvi import ndvi
from ai.feature_engineering.ndre import ndre
from ai.feature_engineering.ndwi import ndwi


def test_ndvi_healthy_canopy():
    assert ndvi(0.8, 0.1) > 0.6


def test_ndre_and_ndwi_range():
    assert -1 <= ndre(0.7, 0.3) <= 1
    assert -1 <= ndwi(0.2, 0.7) <= 1
