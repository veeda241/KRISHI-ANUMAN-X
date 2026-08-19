"""Bi-LSTM-style 14-day weather encoding + NDVI trajectory forecast (PDF Stage 2b)."""
from .cnn_lstm import encode_sequence
from .temporal_transformer import attend


def _weather_sequence(history, weather=None):
    """Build 14-step [temp, humidity, precip, leaf_wetness] matrix from twin history."""
    seq = []
    if history:
        for point in history[-14:]:
            temp = float(point.get("temperature", 28))
            humidity = float(point.get("humidity", 65))
            precip = float(point.get("rainfall", point.get("rain", 0)) or 0)
            # Leaf wetness proxy: high humidity + recent rain
            wetness = min(1.0, (humidity / 100.0) * 0.7 + (0.3 if precip > 0 else 0.0))
            seq.append([temp, humidity, precip, wetness])
    while len(seq) < 14:
        w = weather or {}
        seq.insert(
            0,
            [
                float(w.get("temperature", 28)),
                float(w.get("humidity", 65)),
                float(w.get("rainfall", 0) or 0),
                0.4,
            ],
        )
    return seq[-14:]


def encode_weather_bilstm(history, weather=None):
    seq = _weather_sequence(history, weather)
    # Bidirectional summary: forward trend + reverse trend of humidity/temp
    temps = [r[0] for r in seq]
    hums = [r[1] for r in seq]
    wet = [r[3] for r in seq]
    forward = encode_sequence(hums)
    reverse = encode_sequence(list(reversed(hums)))
    embedding = [
        round(sum(temps) / len(temps) / 50.0, 4),
        round(sum(hums) / len(hums) / 100.0, 4),
        round(sum(wet) / len(wet), 4),
        forward.get("trend", 0.0),
        reverse.get("trend", 0.0),
        forward.get("volatility", 0.0),
    ]
    return {
        "model": "Bi-LSTM (14-day weather)",
        "status": "demo_engine",
        "sequence_len": len(seq),
        "channels": ["temperature", "humidity", "precipitation", "leaf_wetness"],
        "embedding": embedding,
        "stats": {"temp_mean": round(sum(temps) / len(temps), 2), "humidity_mean": round(sum(hums) / len(hums), 2)},
    }


def forecast_ndvi(history, horizon=7, weather=None):
    series = (
        [p.get("ndvi", 0.6) for p in history]
        if history and isinstance(history[0], dict)
        else list(history or [0.6])
    )
    encoded = encode_sequence(series)
    future = attend(series, horizon=horizon)
    bilstm = encode_weather_bilstm(history if history and isinstance(history[0], dict) else [], weather)
    return {
        "history_stats": encoded,
        "forecast": future,
        "horizon_days": horizon,
        "bilstm": bilstm,
        "model": "Bi-LSTM + Temporal Attention",
    }
