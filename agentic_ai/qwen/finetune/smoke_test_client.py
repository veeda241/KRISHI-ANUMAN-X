"""Quick check that the configured Qwen endpoint answers (or falls back)."""
from agentic_ai.qwen.model_client import qwen_client


def main():
    print("Client:", qwen_client.status)
    text = qwen_client.generate(
        "Farmer question: late blight risk, humidity 90%.\n"
        "Retrieved knowledge: apply approved copper fungicide if threshold crossed; no spray if rain in 6h.\n"
        "Give a short verified advisory with timing and next actions."
    )
    print("Reply:", text)


if __name__ == "__main__":
    main()
