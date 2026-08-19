"""Train lightweight HSCNN+ / WASSaTT weights on synthetic RGB→spectrum pairs."""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

from ai.spectral_ai.hscnn_plus.torch_net import HSCNNPlusNet
from ai.spectral_ai.wassatt.torch_net import WASSaTTNet

ROOT = Path(__file__).resolve().parents[2]
HSCNN_OUT = ROOT / "ai" / "spectral_ai" / "hscnn_plus" / "weights" / "hscnn_plus.pt"
WASSATT_OUT = ROOT / "ai" / "spectral_ai" / "wassatt" / "weights" / "wassatt.pt"


def _basis(n_bands=31):
    waves = np.linspace(400, 700, n_bands)
    r = np.exp(-0.5 * ((waves - 610) / 40) ** 2)
    g = np.exp(-0.5 * ((waves - 540) / 35) ** 2)
    b = np.exp(-0.5 * ((waves - 460) / 30) ** 2)
    return np.stack([b, g, r], axis=1).astype(np.float32)


def make_batch(bs=8, size=32, n_bands=31):
    basis = _basis(n_bands)
    rgb = np.random.rand(bs, size, size, 3).astype(np.float32)
    # Vegetation-ish bias
    rgb[..., 1] = np.clip(rgb[..., 1] * 0.5 + 0.4, 0, 1)
    flat = rgb.reshape(bs, -1, 3)
    hsi = flat @ basis.T
    hsi = hsi.reshape(bs, size, size, n_bands)
    noise = np.random.randn(*hsi.shape).astype(np.float32) * 0.01
    hsi = np.clip(hsi + noise, 0, 1)
    x = torch.from_numpy(rgb).permute(0, 3, 1, 2)
    y = torch.from_numpy(hsi).permute(0, 3, 1, 2)
    return x, y


def train_one(model, out_path: Path, steps=120, lr=1e-3, device="cpu"):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    model = model.to(device)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    model.train()
    last_loss = None
    for step in range(steps):
        x, y = make_batch()
        x, y = x.to(device), y.to(device)
        pred = model(x)
        loss = F.l1_loss(pred, y)
        opt.zero_grad()
        loss.backward()
        opt.step()
        last_loss = float(loss.item())
        if step % 30 == 0 or step == steps - 1:
            print(f"  step {step:03d} loss={last_loss:.5f}")
    model.eval()
    torch.save(model.state_dict(), out_path)
    print(f"Saved {out_path} ({out_path.stat().st_size / 1024:.1f} KB)")
    return last_loss


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--steps", type=int, default=120)
    parser.add_argument("--device", default="cpu")
    args = parser.parse_args()

    print("Training HSCNN+")
    train_one(HSCNNPlusNet(), HSCNN_OUT, steps=args.steps, device=args.device)
    print("Training WASSaTT")
    train_one(WASSaTTNet(), WASSATT_OUT, steps=args.steps, device=args.device)
    print("Done.")


if __name__ == "__main__":
    main()
