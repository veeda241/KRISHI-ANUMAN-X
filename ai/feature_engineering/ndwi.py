EPSILON = 1e-5


def ndwi(green, nir):
    """Normalized Difference Water Index (McFeeters)."""
    return (green - nir) / (green + nir + EPSILON)
