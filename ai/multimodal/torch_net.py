"""Late-fusion multimodal net (image/spectral/weather/soil → risk + embedding).

Designed to match the existing `fuse_modalities(...)` API which receives
already-encoded feature vectors (the upstream RGB-to-HSI CNN produces the
spectrum; vegetation indices and weather/soil are pre-normalized elsewhere).
This keeps the multimodal head small and CPU-trainable, matching the
HSCNN+ pattern used elsewhere in `ai/spectral_ai/`.
"""
from __future__ import annotations

import torch
import torch.nn as nn
import torch.nn.functional as F


CROP_DIM = 3        # ndvi, ndre, lai/8  (matches ai.multimodal.image_encoder)
SPECTRAL_DIM = 31   # 400-700 nm, 10 nm step  (matches HSCNN+ default)
WEATHER_DIM = 7     # matches ai.feature_engineering.weather_features.encode_weather
SOIL_DIM = 10       # matches ai.feature_engineering.soil_features.encode_soil


class ImageEncoder(nn.Module):
    def __init__(self, in_dim: int = CROP_DIM, out_dim: int = 64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, 32), nn.GELU(),
            nn.Linear(32, out_dim), nn.GELU(),
        )

    def forward(self, x):
        return self.net(x)


class SpectralEncoder(nn.Module):
    """1-D CNN over the 31-band spectrum — captures band-local patterns."""
    def __init__(self, in_dim: int = SPECTRAL_DIM, out_dim: int = 64):
        super().__init__()
        self.conv = nn.Sequential(
            nn.Conv1d(1, 16, kernel_size=5, padding=2), nn.GELU(),
            nn.Conv1d(16, 32, kernel_size=3, padding=1), nn.GELU(),
            nn.Conv1d(32, 32, kernel_size=3, padding=1), nn.GELU(),
        )
        self.head = nn.Linear(32 * in_dim, out_dim)

    def forward(self, x):
        # x: (B, in_dim) → (B, 1, in_dim)
        h = self.conv(x.unsqueeze(1))
        return self.head(h.flatten(1))


class WeatherEncoder(nn.Module):
    def __init__(self, in_dim: int = WEATHER_DIM, out_dim: int = 64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, 48), nn.GELU(),
            nn.Linear(48, out_dim), nn.GELU(),
        )

    def forward(self, x):
        return self.net(x)


class SoilEncoder(nn.Module):
    def __init__(self, in_dim: int = SOIL_DIM, out_dim: int = 64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, 48), nn.GELU(),
            nn.Linear(48, out_dim), nn.GELU(),
        )

    def forward(self, x):
        return self.net(x)


class LateFusionNet(nn.Module):
    """Concat-MLP late fusion → 32-d embedding + 3-way risk logits."""

    def __init__(
        self,
        crop_dim: int = CROP_DIM,
        spectral_dim: int = SPECTRAL_DIM,
        weather_dim: int = WEATHER_DIM,
        soil_dim: int = SOIL_DIM,
        branch_dim: int = 64,
        embed_dim: int = 32,
    ):
        super().__init__()
        self.crop_dim = crop_dim
        self.spectral_dim = spectral_dim
        self.weather_dim = weather_dim
        self.soil_dim = soil_dim

        self.image_enc = ImageEncoder(crop_dim, branch_dim)
        self.spectral_enc = SpectralEncoder(spectral_dim, branch_dim)
        self.weather_enc = WeatherEncoder(weather_dim, branch_dim)
        self.soil_enc = SoilEncoder(soil_dim, branch_dim)

        fused = branch_dim * 4
        self.fuse = nn.Sequential(
            nn.Linear(fused, 128), nn.GELU(),
            nn.Dropout(0.1),
            nn.Linear(128, 64), nn.GELU(),
        )
        self.embed_head = nn.Linear(64, embed_dim)
        self.risk_head = nn.Linear(64, 3)  # low / medium / high

    def forward(self, crop, spectral, weather, soil):
        h = torch.cat([
            self.image_enc(crop),
            self.spectral_enc(spectral),
            self.weather_enc(weather),
            self.soil_enc(soil),
        ], dim=1)
        h = self.fuse(h)
        embedding = self.embed_head(h)
        logits = self.risk_head(h)
        return embedding, logits


def risk_label_from_features(crop, weather, soil) -> int:
    """Synthetic supervision rule used by the trainer and as a sanity check.

    Returns 0 = low, 1 = medium, 2 = high risk. Designed so a healthy
    canopy (high NDVI, no heat/disease/drought/waterlogging) is low risk,
    while stressed crops push toward high risk.
    """
    ndvi = float(crop[0])
    disease_pressure = float(weather[5])  # 1.0 if humidity>85 & temp>20 else 0.35
    heat = float(weather[4])
    drought = float(soil[8])
    waterlog = float(soil[9])
    stress = (
        (1.0 - ndvi) * 1.5
        + disease_pressure
        + max(0.0, heat) * 0.6
        + drought * 0.7
        + waterlog * 0.5
    )
    if stress < 0.9:
        return 0
    if stress < 1.7:
        return 1
    return 2
