"""Modified Chlorophyll Absorption Ratio Index (visible-spectrum / RGB-SSR path)."""

EPSILON = 1e-6


def mcari(rededge, red, green):
    """MCARI = ((RE - R) - 0.2*(RE - G)) * (RE / R)."""
    return ((rededge - red) - 0.2 * (rededge - green)) * (rededge / (red + EPSILON))
