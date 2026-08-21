"""Train the multimodal late-fusion net on synthetic paired samples.

Mirrors `ai/spectral_ai/train_ssr_weights.py`:
- pure NumPy batch generator (no external dataset needed)
- Adam + cross-entropy on risk labels
- saves `weights/multimodal_fusion.pt`

Run: `python -m ai.multimodal.train --steps 600`
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

from ai.feature_engineering.soil_features import encode_soil
from ai.feature_engineering.weather_features import encode_weather
from ai.multimodal.torch_net import (
    CROP_DIM,
    SOIL_DIM,
    SPECTRAL_DIM,
    WEATHER_DIM,
    LateFusionNet,
    risk_label_from_features,
)

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "ai" / "multimodal" / "weights" / "multimodal_fusion.pt"


def _rand_crop(rng):
    """Sample (ndvi, ndre, lai/8) — vegetation index tuple."""
    health = rng.uniform(0.2, 0.95)
    ndvi = health
    ndre = max(0.05, min(0.85, ndvi * rng.uniform(0.6, 0.9)))
    lai = max(0.3, min(7.5, ndvi * rng.uniform(2.5, 7.0))) / 8.0
    return np.array([ndvi, ndre, lai], dtype=np.float32)


def _rand_spectrum(rng, ndvi):
    """Build a vegetation-shaped 31-band spectrum biased by NDVI."""
    waves = np.linspace(400, 700, SPECTRAL_DIM)
    red_edge = np.exp(-0.5 * ((waves - 700) / 30) ** 2) * ndvi
    nir_plateau = np.clip(ndvi, 0, 1)
    green_peak = np.exp(-0.5 * ((waves - 550) / 35) ** 2) * 0.6
    blue = np.exp(-0.5 * ((waves - 460) / 30) ** 2) * 0.3
    base = 0.1 + red_edge * 0.6 + nir_plateau * 0.4 + green_peak + blue
    return np.clip(base + rng.normal(0, 0.02, SPECTRAL_DIM).astype(np.float32), 0, 1)


def _rand_weather(rng):
    """Random weather dict matching encode_weather keys."""
    return {
        "temperature": float(rng.uniform(15, 42)),
        "humidity": float(rng.uniform(30, 98)),
        "rainfall": float(rng.exponential(2.0)),
        "wind_speed": float(rng.uniform(0, 14)),
    }


def _rand_soil(rng):
    return {
        "nitrogen": float(rng.uniform(5, 110)),
        "phosphorus": float(rng.uniform(3, 90)),
        "potassium": float(rng.uniform(5, 95)),
        "ph": float(rng.uniform(4.2, 9.0)),
        "moisture": float(rng.uniform(8, 92)),
    }


def _weather_vec(weather):
    f = encode_weather(weather)
    return np.array([
        f["temp"] / 50.0,
        f["humidity"] / 100.0,
        f["rain"] / 20.0,
        f["wind"] / 20.0,
        max(0.0, f["heat_stress"]),
        f["disease_pressure"],
        f["spray_window"],
    ], dtype=np.float32)


def _soil_vec(soil):
    f = encode_soil(soil)
    return np.array([
        f["n"] / 100.0,
        f["p"] / 80.0,
        f["k"] / 80.0,
        f["ph"] / 14.0,
        f["moisture"] / 100.0,
        f["npk_balance"] / 100.0,
        f["acidic"],
        f["alkaline"],
        f["drought"],
        f["waterlogged"],
    ], dtype=np.float32)


def make_batch(bs=32, rng=None):
    rng = rng or np.random.default_rng()
    crops = np.zeros((bs, CROP_DIM), dtype=np.float32)
    specs = np.zeros((bs, SPECTRAL_DIM), dtype=np.float32)
    weath = np.zeros((bs, WEATHER_DIM), dtype=np.float32)
    soils = np.zeros((bs, SOIL_DIM), dtype=np.float32)
    labels = np.zeros((bs,), dtype=np.int64)
    for i in range(bs):
        crop = _rand_crop(rng)
        ndvi = float(crop[0])
        spec = _rand_spectrum(rng, ndvi)
        weather = _rand_weather(rng)
        soil = _rand_soil(rng)
        crops[i] = crop
        specs[i] = spec
        weath[i] = _weather_vec(weather)
        soils[i] = _soil_vec(soil)
        labels[i] = risk_label_from_features(crop, _weather_vec(weather), _soil_vec(soil))
    return (
        torch.from_numpy(crops),
        torch.from_numpy(specs),
        torch.from_numpy(weath),
        torch.from_numpy(soils),
        torch.from_numpy(labels),
    )


def train_one(steps=600, lr=1e-3, bs=32, device="cpu", seed=42):
    OUT.parent.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(seed)
    model = LateFusionNet().to(device)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    model.train()
    last_loss = None
    for step in range(steps):
        crop, spec, weath, soil, label = make_batch(bs=bs, rng=rng)
        crop, spec, weath, soil, label = (
            crop.to(device), spec.to(device), weath.to(device), soil.to(device), label.to(device),
        )
        embed, logits = model(crop, spec, weath, soil)
        loss = F.cross_entropy(logits, label)
        opt.zero_grad()
        loss.backward()
        opt.step()
        last_loss = float(loss.item())
        if step % 50 == 0 or step == steps - 1:
            with torch.no_grad():
                pred = logits.argmax(dim=1)
                acc = (pred == label).float().mean().item()
            print(f"  step {step:04d} loss={last_loss:.4f} acc={acc:.3f}")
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
    p.add_argument("--seed", type=int, default=42)
    args = p.parse_args()
    train_one(steps=args.steps, lr=args.lr, bs=args.bs, device=args.device, seed=args.seed)


if __name__ == "__main__":
    main()
