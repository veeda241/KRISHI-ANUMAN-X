EPSILON = 1e-5


def ndvi(nir, red):
    """Normalized Difference Vegetation Index."""
    return (nir - red) / (nir + red + EPSILON)
