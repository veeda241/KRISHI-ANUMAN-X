"""Encode weather observations into model-ready features."""


def encode_weather(weather: dict) -> dict:
    temp = float(weather.get("temperature", 25))
    humidity = float(weather.get("humidity", 60))
    rain = float(weather.get("rainfall", weather.get("rain_1h", 0)) or 0)
    wind = float(weather.get("wind_speed", 0) or 0)
    return {
        "temp": temp,
        "humidity": humidity,
        "rain": rain,
        "wind": wind,
        "heat_stress": max(0.0, (temp - 32) / 10),
        "disease_pressure": 1.0 if humidity > 85 and temp > 20 else 0.35,
        "spray_window": 1.0 if wind < 8 and 15 < temp < 32 else 0.0,
    }
