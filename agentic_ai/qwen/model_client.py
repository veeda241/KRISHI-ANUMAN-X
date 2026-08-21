"""OpenAI-compatible Qwen / Ollama / HF Inference API client with rule-based fallback."""
import os
import time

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

# HF Inference API cold-start can take 20-60s on free tier
HF_COLD_START_TIMEOUT = 90
MAX_RETRIES = 2


def _is_hf_inference_api(base_url: str) -> bool:
    """Detect HuggingFace Inference API endpoints."""
    return "api-inference.huggingface.co" in base_url or "huggingface.co" in base_url


def _build_hf_url(base_url: str, model: str) -> str:
    """Build the correct HF Inference API chat completions URL."""
    base = base_url.rstrip("/")
    # Already has /v1/chat/completions or similar
    if "/chat/completions" in base:
        return base
    # Has /v1 but no chat/completions
    if base.endswith("/v1"):
        return f"{base}/chat/completions"
    # Has the model path but no /v1
    if model in base and "/v1" not in base:
        return f"{base}/v1/chat/completions"
    # Bare HF API URL
    return f"{base}/v1/chat/completions"


class QwenClient:
    """Chat client for fine-tuned or base Qwen served behind /v1/chat/completions."""

    def __init__(self):
        self.base_url = QWEN_BASE_URL.rstrip("/")
        self.model = QWEN_MODEL
        self.api_key = QWEN_API_KEY or os.environ.get("HF_TOKEN", "local")
        self._is_hf = _is_hf_inference_api(self.base_url)

    @property
    def status(self) -> dict:
        return {
            "id": "qwen",
            "model": self.model,
            "base_url": self.base_url,
            "mode": "hf_inference_api" if self._is_hf else "openai_compatible",
            "hf_repo": "Veeda241/krishi-anuman-qwen-1.5b",
            "local_lora": "krishi_qwen_ft/LORA",
        }

    def _build_headers(self) -> dict:
        headers = {"Content-Type": "application/json"}
        if self.api_key and self.api_key != "local":
            headers["Authorization"] = f"Bearer {self.api_key}"
        return headers

    def _call_api(self, messages: dict, timeout: int = 60) -> dict | None:
        """Make a single API call and return parsed JSON or None."""
        if not requests:
            return None

        if self._is_hf:
            url = _build_hf_url(self.base_url, self.model)
        else:
            url = f"{self.base_url}/chat/completions"

        try:
            resp = requests.post(
                url,
                json={
                    "model": self.model,
                    "messages": messages,
                    "temperature": 0.2,
                    "max_tokens": 512,
                },
                timeout=(5, timeout),
                headers=self._build_headers(),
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
                        "source": "hf_inference_api" if self._is_hf else "openai_compatible",
                        "model": self.model,
                    }
            # HF returns 503 when model is loading (cold start)
            if resp.status_code == 503:
                return None
        except requests.exceptions.Timeout:
            return None
        except Exception:
            return None
        return None

    def generate_detailed(self, user_prompt: str) -> dict:
        """Return narrative plus honesty flags (never pretend LLM when offline)."""
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ]

        # For HF Inference API, retry with longer timeout for cold starts
        timeout = HF_COLD_START_TIMEOUT if self._is_hf else 60

        for attempt in range(MAX_RETRIES + 1):
            result = self._call_api(messages, timeout=timeout)
            if result is not None:
                return result

            # On retry for HF, wait for model to warm up
            if self._is_hf and attempt < MAX_RETRIES:
                wait = (attempt + 1) * 5  # 5s, 10s
                print(f"[qwen] HF Inference API not ready, retrying in {wait}s (attempt {attempt + 1}/{MAX_RETRIES})")
                time.sleep(wait)
                # Increase timeout on subsequent attempts
                timeout = HF_COLD_START_TIMEOUT

        return {
            "text": OFFLINE_FALLBACK,
            "qwen_live": False,
            "source": "offline_fallback",
            "model": self.model,
        }

    def generate(self, user_prompt: str) -> str:
        return self.generate_detailed(user_prompt)["text"]

    def probe(self) -> dict:
        """Quick connectivity check — returns status dict."""
        try:
            if not requests:
                return {"ok": False, "reason": "requests not installed"}
            url = f"{self.base_url}/models" if not self._is_hf else self.base_url.rstrip("/")
            resp = requests.get(url, timeout=10, headers=self._build_headers())
            return {"ok": resp.status_code == 200, "status_code": resp.status_code}
        except Exception as e:
            return {"ok": False, "reason": str(e)[:200]}


qwen_client = QwenClient()
