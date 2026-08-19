def encode_spectrum(mean_spectrum: list) -> list:
    if not mean_spectrum:
        return [0.0, 0.0, 0.0]
    return [
        float(sum(mean_spectrum) / len(mean_spectrum)),
        float(max(mean_spectrum)),
        float(min(mean_spectrum)),
    ]
