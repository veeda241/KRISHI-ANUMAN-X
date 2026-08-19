"""WASSaTT-inspired wavelength attention net: RGB → HSI."""
from __future__ import annotations

import torch
import torch.nn as nn
import torch.nn.functional as F


class WASSaTTNet(nn.Module):
    def __init__(self, n_bands: int = 31, base: int = 32):
        super().__init__()
        self.n_bands = n_bands
        self.encoder = nn.Sequential(
            nn.Conv2d(3, base, 3, padding=1),
            nn.ReLU(inplace=True),
            nn.Conv2d(base, base, 3, padding=1),
            nn.ReLU(inplace=True),
        )
        self.attn = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Conv2d(base, max(base // 4, 4), 1),
            nn.ReLU(inplace=True),
            nn.Conv2d(max(base // 4, 4), n_bands, 1),
            nn.Sigmoid(),
        )
        self.expand = nn.Conv2d(base, n_bands, 1)

    def forward(self, x):
        h = self.encoder(x)
        spectral = torch.sigmoid(self.expand(h))
        weights = self.attn(h)  # B, n_bands, 1, 1
        return spectral * weights
