"""Lightweight temporal attention over recent farm observations."""


def attend(values, horizon=7):
    if not values:
        return [0.5] * horizon
    last = values[-1]
    trend = (values[-1] - values[0]) / max(len(values), 1)
    return [round(max(0, min(1, last + trend * (i + 1))), 3) for i in range(horizon)]
