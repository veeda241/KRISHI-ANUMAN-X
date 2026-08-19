"""Push merged (or LoRA) fine-tuned weights to Hugging Face Hub."""
from __future__ import annotations

import argparse
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
# Prefer merged full weights; else LoRA adapters (local Colab download layouts).
CANDIDATES = [
    ROOT / "models" / "krishi_qwen_ft" / "merged",
    ROOT / "krishi_qwen_ft" / "merged",
    ROOT / "models" / "krishi_qwen_ft" / "lora",
    ROOT / "models" / "krishi_qwen_ft" / "LORA",
    ROOT / "krishi_qwen_ft" / "lora",
    ROOT / "krishi_qwen_ft" / "LORA",
    ROOT / "krishi_qwen_ft" / "checkpoints" / "checkpoint-120",
]


def _is_complete_merged(path: Path) -> bool:
    """Reject incomplete Chrome downloads (.crdownload) without real weight files."""
    if not path.is_dir():
        return False
    has_weights = any(path.glob("*.safetensors")) or any(path.glob("pytorch_model*.bin"))
    has_partial = any(path.glob("*.crdownload")) or any(path.glob("*.tmp"))
    if has_partial and not has_weights:
        return False
    return has_weights or any(path.glob("adapter_model.safetensors"))


def _resolve_model_dir(explicit: Path | None) -> Path:
    if explicit is not None:
        return explicit
    for cand in CANDIDATES:
        if _is_complete_merged(cand):
            return cand
    # Fall back to first existing dir for a clearer error
    for cand in CANDIDATES:
        if cand.exists():
            return cand
    return CANDIDATES[0]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--repo",
        required=True,
        help="Hugging Face repo id, e.g. Veeda241/krishi-anuman-qwen-1.5b",
    )
    parser.add_argument("--model-dir", type=Path, default=None)
    parser.add_argument("--private", action="store_true")
    parser.add_argument(
        "--token",
        default=os.environ.get("HF_TOKEN") or os.environ.get("HUGGING_FACE_HUB_TOKEN", ""),
    )
    args = parser.parse_args()

    model_dir = _resolve_model_dir(args.model_dir)
    if not model_dir.exists() or not _is_complete_merged(model_dir):
        raise SystemExit(
            f"No complete model at {model_dir}.\n\n"
            "Your krishi_qwen_ft/merged folder may still be downloading (.crdownload).\n"
            "Use the LORA folder instead (small, complete):\n"
            "  python -m agentic_ai.qwen.finetune.push_to_hub "
            "--repo Veeda241/krishi-anuman-qwen-1.5b "
            "--model-dir krishi_qwen_ft/LORA\n\n"
            "Or finish downloading merged/*.safetensors (not .crdownload)."
        )

    token = args.token
    if not token:
        try:
            from huggingface_hub import get_token

            token = get_token() or ""
        except Exception:
            token = ""
    if not token:
        raise SystemExit("Set HF_TOKEN or run `hf auth login` first")

    from huggingface_hub import HfApi, login

    login(token=token)
    api = HfApi(token=token)
    api.create_repo(args.repo, private=args.private, exist_ok=True, repo_type="model")

    readme = f"""---
license: apache-2.0
base_model: unsloth/qwen2.5-1.5b-instruct-unsloth-bnb-4bit
library_name: peft
tags:
  - agriculture
  - india
  - advisory
  - qwen
  - qwen2.5
  - lora
  - krishi-anuman-x
  - sih25099
language:
  - en
  - hi
pipeline_tag: text-generation
---

# KRISHI-ANUMAN-X Advisory LLM (LoRA)

LoRA adapters fine-tuned on ICAR/IPM farm advisories for **Qwen2.5-1.5B-Instruct**.

## Load

```python
from peft import AutoPeftModelForCausalLM
from transformers import AutoTokenizer

model = AutoPeftModelForCausalLM.from_pretrained("{args.repo}")
tokenizer = AutoTokenizer.from_pretrained("{args.repo}")
```

Or merge locally, then serve with vLLM/Ollama and set:

```env
QWEN_BASE_URL=http://localhost:8000/v1
QWEN_MODEL=...
```

See project `agentic_ai/qwen/finetune/README.md`.
"""
    (model_dir / "README.md").write_text(readme, encoding="utf-8")

    print(f"Uploading {model_dir} -> https://huggingface.co/{args.repo}")
    api.upload_folder(
        folder_path=str(model_dir),
        repo_id=args.repo,
        repo_type="model",
        commit_message="Upload KRISHI-ANUMAN-X LoRA advisory adapters",
    )
    print("Done.")
    print(f"Model card: https://huggingface.co/{args.repo}")


if __name__ == "__main__":
    main()
