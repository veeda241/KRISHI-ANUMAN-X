"""HSCNN+-inspired dense residual net: RGB (3) → HSI (n_bands)."""
from __future__ import annotations

import torch
import torch.nn as nn
import torch.nn.functional as F


class ResidualDenseBlock(nn.Module):
    def __init__(self, channels: int, growth: int = 16):
        super().__init__()
        self.conv1 = nn.Conv2d(channels, growth, 3, padding=1)
        self.conv2 = nn.Conv2d(channels + growth, growth, 3, padding=1)
        self.conv3 = nn.Conv2d(channels + 2 * growth, channels, 3, padding=1)

    def forward(self, x):
        c1 = F.relu(self.conv1(x), inplace=True)
        c2 = F.relu(self.conv2(torch.cat([x, c1], dim=1)), inplace=True)
        c3 = self.conv3(torch.cat([x, c1, c2], dim=1))
        return x + 0.2 * c3


class HSCNNPlusNet(nn.Module):
    def __init__(self, n_bands: int = 31, base: int = 32):
        super().__init__()
        self.head = nn.Conv2d(3, base, 3, padding=1)
        self.rdb1 = ResidualDenseBlock(base)
        self.rdb2 = ResidualDenseBlock(base)
        self.rdb3 = ResidualDenseBlock(base)
        self.tail = nn.Conv2d(base, n_bands, 3, padding=1)

    def forward(self, x):
        # x: B,3,H,W in 0..1
        h = F.relu(self.head(x), inplace=True)
        h = self.rdb1(h)
        h = self.rdb2(h)
        h = self.rdb3(h)
        return torch.sigmoid(self.tail(h))
