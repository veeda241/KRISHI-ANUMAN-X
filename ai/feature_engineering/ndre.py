EPSILON = 1e-5


def ndre(nir, rededge):
    """Normalized Difference Red Edge — chlorophyll / nitrogen sensitive."""
    return (nir - rededge) / (nir + rededge + EPSILON)
