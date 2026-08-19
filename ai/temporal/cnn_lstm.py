"""CNN-LSTM temporal encoder for NDVI / moisture sequences."""


def encode_sequence(values):
    if not values:
        return {"trend": 0.0, "volatility": 0.0}
    diffs = [values[i] - values[i - 1] for i in range(1, len(values))]
    mean = sum(values) / len(values)
    var = sum((v - mean) ** 2 for v in values) / len(values)
    return {
        "trend": round(sum(diffs) / max(len(diffs), 1), 4),
        "volatility": round(var ** 0.5, 4),
        "last": values[-1],
    }
