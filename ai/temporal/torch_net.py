"""1-D CNN + Bi-LSTM temporal net for 14-step weather / NDVI sequences.

Input shape: (B, T=14, C=5) where channels are
[temperature/50, humidity/100, precip/20, leaf_wetness, ndvi].

Architecture:
    Conv1d (5 → 32, k=3) → Conv1d (32 → 32, k=3)
    → Bi-LSTM (input=32, hidden=64, layers=2)
    → mean+max pool over time
    → Linear → 6-d embedding
    → Linear → 7-step NDVI forecast (sigmoid-bounded)
"""
from __future__ import annotations

import torch
import torch.nn as nn


SEQ_LEN = 14
IN_CHANNELS = 5
EMBED_DIM = 6
FORECAST_HORIZON = 7


class CNNLSTMNet(nn.Module):
    def __init__(
        self,
        in_channels: int = IN_CHANNELS,
        seq_len: int = SEQ_LEN,
        cnn_channels: int = 32,
        lstm_hidden: int = 64,
        lstm_layers: int = 2,
        embed_dim: int = EMBED_DIM,
        horizon: int = FORECAST_HORIZON,
    ):
        super().__init__()
        self.seq_len = seq_len
        self.horizon = horizon

        self.cnn = nn.Sequential(
            nn.Conv1d(in_channels, cnn_channels, kernel_size=3, padding=1),
            nn.GELU(),
            nn.Conv1d(cnn_channels, cnn_channels, kernel_size=3, padding=1),
            nn.GELU(),
        )
        self.lstm = nn.LSTM(
            input_size=cnn_channels,
            hidden_size=lstm_hidden,
            num_layers=lstm_layers,
            batch_first=True,
            bidirectional=True,
            dropout=0.1 if lstm_layers > 1 else 0.0,
        )
        lstm_out = lstm_hidden * 2
        self.embed_head = nn.Sequential(
            nn.Linear(lstm_out * 2, 64),  # mean+max pool
            nn.GELU(),
            nn.Linear(64, embed_dim),
        )
        self.forecast_head = nn.Sequential(
            nn.Linear(lstm_out, 64),
            nn.GELU(),
            nn.Linear(64, horizon),
            nn.Sigmoid(),
        )

    def forward(self, x):
        # x: (B, T, C)
        h = self.cnn(x.transpose(1, 2))           # (B, cnn_channels, T)
        h = h.transpose(1, 2)                     # (B, T, cnn_channels)
        out, _ = self.lstm(h)                     # (B, T, 2*hidden)
        last = out[:, -1, :]                      # (B, 2*hidden)
        mean = out.mean(dim=1)                    # (B, 2*hidden)
        pooled = torch.cat([mean, last], dim=1)   # (B, 4*hidden)
        embedding = self.embed_head(pooled)       # (B, embed_dim)
        forecast = self.forecast_head(last)       # (B, horizon)
        return embedding, forecast
