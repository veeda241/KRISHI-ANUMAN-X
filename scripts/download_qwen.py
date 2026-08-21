"""Download base Qwen2.5-1.5B + the HF LoRA adapter and merge into krishi_qwen_ft/merged/.

Usage:
    python scripts/download_qwen.py            # full base + merge (~3 GB)
    python scripts/download_qwen.py --lora-only   # only the ~80 MB LoRA adapter
    python scripts/download_qwen.py --check       # check if merged model is complete

Requires: pip install "huggingface_hub>=0.24" "peft>=0.11" "transformers>=4.45" "torch>=2.2"
"""
from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LORA_REPO = "Veeda241/krishi-anuman-qwen-1.5b"
BASE_REPO = "unsloth/Qwen2.5-1.5B-Instruct"
MERGED_DIR = ROOT / "krishi_qwen_ft" / "merged"
LORA_DIR = ROOT / "krishi_qwen_ft" / "LORA"


def _log(msg: str) -> None:
    print(f"[download_qwen] {msg}", flush=True)


def need(pkg: str) -> None:
    try:
        __import__(pkg)
    except ImportError:
        sys.exit(
            f"Missing dependency: {pkg}. "
            f"Install with: pip install {pkg}"
        )


def _cleanup_duplicates(directory: Path) -> None:
    """Remove duplicate files like 'foo (1).ext' left by interrupted downloads."""
    for p in directory.iterdir():
        if " (1)" in p.name or " (2)" in p.name:
            _log(f"Removing duplicate file: {p.name}")
            p.unlink(missing_ok=True)


def is_merged_complete() -> bool:
    """Check if the merged directory has actual model weight files."""
    if not MERGED_DIR.exists():
        return False
    # Must have at least one safetensors weight file
    has_weights = any(MERGED_DIR.glob("*.safetensors"))
    # Must not have only partial downloads
    has_partial = any(MERGED_DIR.glob("*.crdownload")) or any(MERGED_DIR.glob("*.tmp"))
    has_config = (MERGED_DIR / "config.json").exists()
    has_tokenizer = (MERGED_DIR / "tokenizer.json").exists()
    return has_config and has_tokenizer and has_weights and not has_partial


def download_lora_only() -> Path:
    from huggingface_hub import snapshot_download

    _log(f"Downloading LoRA adapter from {LORA_REPO} -> {LORA_DIR}")
    LORA_DIR.mkdir(parents=True, exist_ok=True)
    path = snapshot_download(
        repo_id=LORA_REPO,
        local_dir=str(LORA_DIR),
        allow_patterns=[
            "adapter_*.json",
            "adapter_model.safetensors",
            "chat_template.jinja",
            "tokenizer*",
        ],
    )
    _log(f"LoRA adapter saved -> {path}")
    return Path(path)


def download_base_and_merge() -> Path:
    need("torch")
    need("transformers")
    need("peft")

    import torch
    from huggingface_hub import snapshot_download
    from peft import PeftModel
    from transformers import AutoModelForCausalLM, AutoTokenizer

    # Clean up incomplete merged dir and duplicates
    if MERGED_DIR.exists() and not is_merged_complete():
        _log(f"Incomplete merged dir detected at {MERGED_DIR} — cleaning up")
        _cleanup_duplicates(MERGED_DIR)
        # Check again after cleanup
        if not is_merged_complete():
            _log("Merged dir still incomplete after cleanup — will re-merge")

    _log(f"Downloading base model {BASE_REPO} (float16, CPU)")
    base_cache = snapshot_download(
        repo_id=BASE_REPO,
        allow_patterns=[
            "config.json",
            "generation_config.json",
            "tokenizer*",
            "merges.txt",
            "vocab.json",
            "*.safetensors",
            "model.safetensors.index.json",
        ],
    )
    _log(f"Downloading LoRA adapter {LORA_REPO}")
    lora_path = snapshot_download(
        repo_id=LORA_REPO,
        allow_patterns=[
            "adapter_*.json",
            "adapter_model.safetensors",
        ],
    )

    _log("Loading base model in float16 on CPU")
    base = AutoModelForCausalLM.from_pretrained(
        base_cache,
        torch_dtype=torch.float16,
        device_map={"": "cpu"},
        low_cpu_mem_usage=True,
    )
    tok = AutoTokenizer.from_pretrained(base_cache)

    _log("Applying LoRA adapter and merging")
    peft_model = PeftModel.from_pretrained(base, lora_path)
    merged = peft_model.merge_and_unload()

    MERGED_DIR.mkdir(parents=True, exist_ok=True)
    _log(f"Saving merged model -> {MERGED_DIR}")
    merged.save_pretrained(str(MERGED_DIR), safe_serialization=True, max_shard_size="2GB")
    tok.save_pretrained(str(MERGED_DIR))

    src_template = Path(lora_path) / "chat_template.jinja"
    if src_template.exists():
        shutil.copy2(src_template, MERGED_DIR / "chat_template.jinja")

    _log(f"Done. Merged files:")
    for p in sorted(MERGED_DIR.iterdir()):
        size_mb = p.stat().st_size / (1024 * 1024)
        _log(f"  {p.name}  ({size_mb:.1f} MB)")
    return MERGED_DIR


def main() -> None:
    parser = argparse.ArgumentParser(description="Download + merge Qwen2.5-1.5B + Krishi LoRA")
    parser.add_argument(
        "--lora-only",
        action="store_true",
        help="Only download the LoRA adapter (no merge, ~80 MB).",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Check if the merged model is complete and exit.",
    )
    parser.add_argument(
        "--hf-token",
        default=None,
        help="HF token if the repo is gated (this one is public).",
    )
    args = parser.parse_args()

    if args.hf_token:
        import os
        os.environ["HF_TOKEN"] = args.hf_token

    if args.check:
        if is_merged_complete():
            _log(f"Merged model is COMPLETE at {MERGED_DIR}")
            sys.exit(0)
        else:
            _log(f"Merged model is INCOMPLETE at {MERGED_DIR}")
            _log("Run without --check to re-download and merge")
            sys.exit(1)

    if args.lora_only:
        download_lora_only()
        return

    try:
        download_base_and_merge()
    except ImportError as exc:
        sys.exit(
            f"\nDependency missing: {exc}\n"
            f"Install: pip install \"huggingface_hub>=0.24\" \"peft>=0.11\" "
            f"\"transformers>=4.45\" \"torch>=2.2\"\n"
            f"Or run with --lora-only to skip the merge."
        )


if __name__ == "__main__":
    main()
