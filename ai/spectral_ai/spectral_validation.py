"""Reconstruction quality metrics (SAM, RMSE, PSNR)."""
import math
import numpy as np


def spectral_angle(pred, target):
    p = pred.reshape(-1, pred.shape[-1])
    t = target.reshape(-1, target.shape[-1])
    num = np.sum(p * t, axis=1)
    den = np.linalg.norm(p, axis=1) * np.linalg.norm(t, axis=1) + 1e-8
    return float(np.mean(np.arccos(np.clip(num / den, -1, 1))))


def rmse(pred, target):
    return float(np.sqrt(np.mean((pred - target) ** 2)))


def psnr(pred, target):
    err = rmse(pred, target)
    if err == 0:
        return 99.0
    return float(20 * math.log10(1.0 / err))


def validate_reconstruction(pred, target) -> dict:
    return {
        "sam_rad": round(spectral_angle(pred, target), 4),
        "rmse": round(rmse(pred, target), 4),
        "psnr": round(psnr(pred, target), 2),
    }
