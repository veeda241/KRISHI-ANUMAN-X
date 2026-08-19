from .model_client import qwen_client
from .prompts import build_user_prompt


def generate_response(query, docs, farm_state):
    """Return plain text (compat). Prefer generate_response_detailed for honesty flags."""
    return generate_response_detailed(query, docs, farm_state)["text"]


def generate_response_detailed(query, docs, farm_state):
    prompt = build_user_prompt(query, docs, farm_state)
    return qwen_client.generate_detailed(prompt)
