from ai.feature_engineering.weather_features import encode_weather


def encode_weather_vec(weather: dict) -> list:
    feats = encode_weather(weather)
    return [feats["temp"] / 50, feats["humidity"] / 100, feats["heat_stress"], feats["disease_pressure"]]
