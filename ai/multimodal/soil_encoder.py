from ai.feature_engineering.soil_features import encode_soil


def encode_soil_vec(soil: dict) -> list:
    feats = encode_soil(soil)
    return [feats["n"] / 100, feats["p"] / 80, feats["k"] / 80, feats["ph"] / 14, feats["moisture"] / 100]
