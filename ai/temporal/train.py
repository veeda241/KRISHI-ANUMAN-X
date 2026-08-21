"""Train the CNN-BiLSTM temporal net on synthetic 14-step weather/NDVI sequences.

Mirrors `ai/spectral_ai/train_ssr_weights.py` and `ai/multimodal/train.py`:
- pure NumPy batch generator (no external dataset needed)
- Adam + MSE on the 7-day NDVI forecast
- auxiliary cross-entropy on a derived weather-stress class (helps the
  embedding head learn discriminative features for downstream tasks)
- saves `weights/cnn_lstm.pt`

Run: `python -m ai.temporal.train --steps 600`
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

from ai.temporal.torch_net import CNNLSTMNet, FORECAST_HORIZON, IN_CHANNELS, SEQ_LEN

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "ai" / "temporal" / "weights" / "cnn_lstm.pt"


def _seasonal_temp(day_idx, base, amp):
    return base + amp * np.sin(2 * np.pi * (day_idx - 4) / 14.0)


def _drift_ndvi(rain_series, temp_series, base_health, rng):
    """Smooth NDVI trajectory over 21 days (14 history + 7 future).

    NDVI rises with rain and gentle warmth, drops under heat stress or
    prolonged drought, with light noise.
    """
    ndvi = np.zeros(SEQ_LEN + FORECAST_HORIZON, dtype=np.float32)
    ndvi[0] = base_health
    cum_rain = 0.0
    for t in range(1, SEQ_LEN + FORECAST_HORIZON):
        rain = rain_series[t] if t < len(rain_series) else rain_series[-1]
        temp = temp_series[t] if t < len(temp_series) else temp_series[-1]
        cum_rain = 0.9 * cum_rain + rain
        heat = max(0.0, (temp - 32) / 10.0)
        next_ndvi = (
            ndvi[t - 1]
            + 0.04 * (cum_rain - 0.5)        # rain boost
            - 0.03 * heat                     # heat penalty
            + 0.005 * (0.6 - ndvi[t - 1])     # pull toward healthy
            + float(rng.normal(0, 0.01))
        )
        ndvi[t] = float(np.clip(next_ndvi, 0.05, 0.95))
    return ndvi


def make_batch(bs=32, rng=None):
    rng = rng or np.random.default_rng()
    seqs = np.zeros((bs, SEQ_LEN, IN_CHANNELS), dtype=np.float32)
    futures = np.zeros((bs, FORECAST_HORIZON), dtype=np.float32)
    stress = np.zeros((bs,), dtype=np.int64)  # 0 healthy / 1 mild / 2 severe

    for i in range(bs):
        base_temp = rng.uniform(20, 38)
        temp_amp = rng.uniform(2, 6)
        base_health = rng.uniform(0.35, 0.85)
        total_rain = rng.uniform(0, 60)
        heat_bias = max(0.0, (base_temp - 32) / 10.0)

        temps = np.array([_seasonal_temp(d, base_temp, temp_amp) for d in range(SEQ_LEN + FORECAST_HORIZON)])
        rains = np.clip(rng.gamma(2.0, 0.6, SEQ_LEN + FORECAST_HORIZON), 0, 25)
        rains *= total_rain / max(1.0, rains.sum() + 1e-6)
        hums = np.clip(70 - 0.8 * (temps - 25) + 8 * np.sin(np.arange(SEQ_LEN + FORECAST_HORIZON) / 2.0) + rng.normal(0, 3, SEQ_LEN + FORECAST_HORIZON), 20, 99)

        ndvi = _drift_ndvi(rains, temps, base_health, rng)
        leaf_wet = np.clip((hums / 100.0) * 0.7 + (rains > 0.5).astype(np.float32) * 0.3, 0, 1)

        seqs[i, :, 0] = np.clip(temps[:SEQ_LEN] / 50.0, 0, 1.5)
        seqs[i, :, 1] = np.clip(hums[:SEQ_LEN] / 100.0, 0, 1.2)
        seqs[i, :, 2] = np.clip(rains[:SEQ_LEN] / 20.0, 0, 2.0)
        seqs[i, :, 3] = leaf_wet[:SEQ_LEN]
        seqs[i, :, 4] = ndvi[:SEQ_LEN]
        futures[i] = ndvi[SEQ_LEN:]

        load = float(np.clip(heat_bias - 0.05 * total_rain + (1 - base_health), 0, 2))
        stress[i] = 0 if load < 0.5 else (1 if load < 1.1 else 2)

    return (
        torch.from_numpy(seqs),
        torch.from_numpy(futures),
        torch.from_numpy(stress),
    )


def train_one(steps=600, lr=1e-3, bs=32, device="cpu", seed=7):
    OUT.parent.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(seed)
    model = CNNLSTMNet().to(device)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    model.train()
    last_loss = None
    for step in range(steps):
        seq, future, stress = make_batch(bs=bs, rng=rng)
        seq, future, stress = seq.to(device), future.to(device), stress.to(device)
        embed, forecast = model(seq)
        loss_f = F.mse_loss(forecast, future)
        loss_e = F.cross_entropy(embed, stress)
        loss = loss_f + 0.2 * loss_e
        opt.zero_grad()
        loss.backward()
        opt.step()
        last_loss = float(loss.item())
        if step % 50 == 0 or step == steps - 1:
            with torch.no_grad():
                err = (forecast - future).abs().mean().item()
                acc = (embed.argmax(dim=1) == stress).float().mean().item()
            print(f"  step {step:04d} loss={last_loss:.4f} mse={err:.4f} acc={acc:.3f}")
    model.eval()
    torch.save(model.state_dict(), OUT)
    print(f"Saved {OUT} ({OUT.stat().st_size / 1024:.1f} KB)")
    return last_loss


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--steps", type=int, default=600)
    p.add_argument("--bs", type=int, default=32)
    p.add_argument("--lr", type=float, default=1e-3)
    p.add_argument("--device", default="cpu")
    p.add_argument("--seed", type=int, default=7)
    args = p.parse_args()
    train_one(steps=args.steps, lr=args.lr, bs=args.bs, device=args.device, seed=args.seed)


if __name__ == "__main__":
    main()
