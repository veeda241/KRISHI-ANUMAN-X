"""Export LoRA adapter to GGUF Q4_K_M for Ollama serving.

Usage:
    python -m agentic_ai.qwen.finetune.export_gguf
    python -m agentic_ai.qwen.finetune.export_gguf --quant q4_k_m

Requires: pip install unsloth (for GGUF export support)
Falls back to llama.cpp convert if Unsloth GGUF export is unavailable.
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
LORA_DIR = ROOT / "krishi_qwen_ft" / "LORA"
MERGED_DIR = ROOT / "krishi_qwen_ft" / "merged"
GGUF_DIR = ROOT / "krishi_qwen_ft" / "gguf"
BASE_REPO = "unsloth/Qwen2.5-1.5B-Instruct"


def _log(msg: str) -> None:
    print(f"[export_gguf] {msg}", flush=True)


def _is_complete_merged(path: Path) -> bool:
    if not path.is_dir():
        return False
    return any(path.glob("*.safetensors")) and (path / "config.json").exists()


def export_with_unsloth(quant: str) -> Path:
    """Use Unsloth's built-in GGUF export (preferred)."""
    try:
        from unsloth import FastLanguageModel
    except ImportError:
        raise RuntimeError(
            "Unsloth not installed. Install with:\n"
            "  pip install unsloth\n"
            "Or use --method convert to use llama.cpp instead."
        )

    import torch
    from peft import PeftModel
    from transformers import AutoModelForCausalLM, AutoTokenizer

    GGUF_DIR.mkdir(parents=True, exist_ok=True)

    # Try merged dir first, then download base + apply LoRA
    if _is_complete_merged(MERGED_DIR):
        _log(f"Loading merged model from {MERGED_DIR}")
        model = AutoModelForCausalLM.from_pretrained(
            str(MERGED_DIR),
            torch_dtype=torch.float16,
            device_map={"": "cpu"},
            low_cpu_mem_usage=True,
        )
        tokenizer = AutoTokenizer.from_pretrained(str(MERGED_DIR))
    else:
        _log(f"Loading base model {BASE_REPO} + LoRA adapter")
        from huggingface_hub import snapshot_download

        base_cache = snapshot_download(repo_id=BASE_REPO)
        lora_cache = snapshot_download(
            repo_id="Veeda241/krishi-anuman-qwen-1.5b",
            allow_patterns=["adapter_*.json", "adapter_model.safetensors"],
        )

        base = AutoModelForCausalLM.from_pretrained(
            base_cache,
            torch_dtype=torch.float16,
            device_map={"": "cpu"},
            low_cpu_mem_usage=True,
        )
        tokenizer = AutoTokenizer.from_pretrained(base_cache)
        peft_model = PeftModel.from_pretrained(base, lora_cache)
        model = peft_model.merge_and_unload()

    _log(f"Exporting GGUF ({quant}) -> {GGUF_DIR}")
    model.save_pretrained_gguf(str(GGUF_DIR), tokenizer, quantization_method=quant)

    _log("GGUF export complete:")
    for p in sorted(GGUF_DIR.glob("*.gguf")):
        size_mb = p.stat().st_size / (1024 * 1024)
        _log(f"  {p.name}  ({size_mb:.1f} MB)")

    return GGUF_DIR


def export_with_llama_cpp(quant: str) -> Path:
    """Fallback: use llama.cpp convert + quantize if available."""
    _log("Trying llama.cpp convert (Unsloth GGUF export not available)")

    # Check for llama.cpp
    llama_cpp_bin = shutil.which("llama-quantize") or shutil.which("quantize")
    if not llama_cpp_bin:
        raise RuntimeError(
            "Neither Unsloth nor llama.cpp found.\n"
            "Install one of:\n"
            "  pip install unsloth\n"
            "  brew install llama.cpp  OR  pip install llama-cpp-python"
        )

    if not _is_complete_merged(MERGED_DIR):
        raise RuntimeError(
            f"Merged model not found at {MERGED_DIR}\n"
            "Run: python scripts/download_qwen.py"
        )

    GGUF_DIR.mkdir(parents=True, exist_ok=True)
    f16_path = str(GGUF_DIR / "model-f16.gguf")
    out_path = str(GGUF_DIR / f"unsloth.{quant.upper()}.gguf")

    # Convert to f16 GGUF
    convert_script = shutil.which("convert-hf-to-gguf") or shutil.which("convert")
    if convert_script:
        _log(f"Converting HF -> f16 GGUF")
        subprocess.run([convert_script, str(MERGED_DIR), "--outfile", f16_path], check=True)

        # Quantize
        _log(f"Quantizing {quant}")
        subprocess.run([llama_cpp_bin, f16_path, out_path, quant.upper()], check=True)
        Path(f16_path).unlink(missing_ok=True)
    else:
        raise RuntimeError("convert-hf-to-gguf not found in PATH")

    _log("GGUF export complete:")
    for p in sorted(GGUF_DIR.glob("*.gguf")):
        size_mb = p.stat().st_size / (1024 * 1024)
        _log(f"  {p.name}  ({size_mb:.1f} MB)")

    return GGUF_DIR


def main():
    parser = argparse.ArgumentParser(description="Export Qwen FT model to GGUF for Ollama")
    parser.add_argument("--quant", default="q4_k_m", help="Quantization method (default: q4_k_m)")
    parser.add_argument("--method", choices=["unsloth", "convert", "auto"], default="auto",
                        help="Export method: unsloth (preferred), convert (llama.cpp), auto (try both)")
    args = parser.parse_args()

    if GGUF_DIR.exists() and any(GGUF_DIR.glob("*.gguf")):
        _log(f"GGUF already exists at {GGUF_DIR}")
        for p in sorted(GGUF_DIR.glob("*.gguf")):
            size_mb = p.stat().st_size / (1024 * 1024)
            _log(f"  {p.name}  ({size_mb:.1f} MB)")
        _log("Delete the gguf/ directory to re-export")
        return

    try:
        if args.method in ("unsloth", "auto"):
            try:
                export_with_unsloth(args.quant)
                return
            except (ImportError, RuntimeError) as e:
                if args.method == "unsloth":
                    raise
                _log(f"Unsloth export failed: {e}")
                _log("Falling back to llama.cpp convert...")

        export_with_llama_cpp(args.quant)

    except RuntimeError as e:
        _log(f"ERROR: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
