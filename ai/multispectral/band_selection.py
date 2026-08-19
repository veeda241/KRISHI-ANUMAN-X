"""Pick agronomically useful MSI bands from a cube or named mapping."""

AGRI_BANDS = {
    "blue": 0,
    "green": 1,
    "red": 2,
    "rededge": 3,
    "nir": 4,
    "swir": 5,
}


def select_bands(cube, names=("red", "nir", "rededge", "green")):
    if isinstance(cube, dict):
        return {n: cube[n] for n in names if n in cube}
    selected = {}
    for name in names:
        idx = AGRI_BANDS.get(name)
        if idx is not None and idx < cube.shape[-1]:
            selected[name] = cube[..., idx]
    return selected
