"""Bhashini-compatible translation stub for farmer-facing advisories."""
import os

try:
    import requests
except ImportError:
    requests = None


class BhashiniService:
    def __init__(self):
        self.api_key = os.environ.get("BHASHINI_API_KEY", "")
        self.endpoint = os.environ.get("BHASHINI_ENDPOINT", "")

    def translate(self, text: str, source="en", target="hi"):
        if not text:
            return text
        if self.api_key and self.endpoint and requests:
            try:
                resp = requests.post(
                    self.endpoint,
                    json={"text": text, "source": source, "target": target},
                    headers={"Authorization": f"Bearer {self.api_key}"},
                    timeout=8,
                )
                if resp.status_code == 200:
                    return resp.json().get("translated", text)
            except Exception:
                pass
        return text

    def supported_languages(self):
        return [
            "en", "hi", "ta", "te", "mr", "bn", "gu", "kn", "ml", "pa", "or", "as",
        ]


bhashini_service = BhashiniService()
