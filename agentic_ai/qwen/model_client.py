"""OpenAI-compatible Qwen / Ollama / HF client with rule-based fallback."""
import os

try:
    import requests
except ImportError:
    requests = None

from backend.config import QWEN_BASE_URL, QWEN_MODEL, QWEN_API_KEY
from .prompts import SYSTEM_PROMPT

OFFLINE_FALLBACK = (
    "Verified advisory (offline mode — live Qwen unavailable): follow the retrieved ICAR actions, "
    "inspect the highest-risk zone today, and delay chemical sprays if wind or rain is high."
)


class QwenClient:
    """Chat client for fine-tuned or base Qwen served behind /v1/chat/completions."""

    def __init__(self):
        self.base_url = QWEN_BASE_URL.rstrip("/")
        self.model = QWEN_MODEL
        self.api_key = QWEN_API_KEY or os.environ.get("HF_TOKEN", "local")

    @property
    def status(self) -> dict:
        return {
            "id": "qwen",
            "model": self.model,
            "base_url": self.base_url,
            "mode": "openai_compatible",
            "hf_repo": "Veeda241/krishi-anuman-qwen-1.5b",
            "local_lora": "krishi_qwen_ft/LORA",
        }

    def generate_detailed(self, user_prompt: str) -> dict:
        """Return narrative plus honesty flags (never pretend LLM when offline)."""
        if requests:
            try:
                resp = requests.post(
                    f"{self.base_url}/chat/completions",
                    json={
                        "model": self.model,
                        "messages": [
                            {"role": "system", "content": SYSTEM_PROMPT},
                            {"role": "user", "content": user_prompt},
                        ],
                        "temperature": 0.2,
                        "max_tokens": 512,
                    },
                    timeout=60,
                    headers={"Authorization": f"Bearer {self.api_key}"},
                )
                if resp.status_code == 200:
                    data = resp.json()
                    choice = data["choices"][0]
                    msg = choice.get("message") or {}
                    content = msg.get("content") or choice.get("text") or ""
                    if content.strip():
                        return {
                            "text": content.strip(),
                            "qwen_live": True,
                            "source": "openai_compatible",
                            "model": self.model,
                        }
            except Exception as exc:
                return {
                    "text": OFFLINE_FALLBACK,
                    "qwen_live": False,
                    "source": "offline_fallback",
                    "model": self.model,
                    "error": str(exc)[:200],
                }
        return {
            "text": OFFLINE_FALLBACK,
            "qwen_live": False,
            "source": "offline_fallback",
            "model": self.model,
        }

    def generate(self, user_prompt: str) -> str:
        return self.generate_detailed(user_prompt)["text"]


qwen_client = QwenClient()
