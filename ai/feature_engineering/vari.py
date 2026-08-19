"""Visible Atmospherically Resistant Index (RGB-SSR path; no NIR required)."""

EPSILON = 1e-6


def vari(green, red, blue):
    """VARI = (G - R) / (G + R - B)."""
    return (green - red) / (green + red - blue + EPSILON)
