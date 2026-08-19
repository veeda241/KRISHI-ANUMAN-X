def encode_image(summary: dict) -> list:
    return [
        float(summary.get("ndvi", 0.5)),
        float(summary.get("ndre", 0.4)),
        float(summary.get("lai", 3.0)) / 8.0,
    ]
