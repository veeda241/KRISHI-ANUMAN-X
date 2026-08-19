"""
Fine-tune a lightweight Qwen2.5 Instruct model with Unsloth (QLoRA), then merge.

Requires GPU +: pip install -r agentic_ai/qwen/finetune/requirements-finetune.txt

Example:
  python -m agentic_ai.qwen.finetune.build_dataset
  python -m agentic_ai.qwen.finetune.train_unsloth --steps 120
  python -m agentic_ai.qwen.finetune.push_to_hub --repo YOUR_USER/krishi-anuman-qwen-1.5b
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_DATA = ROOT / "data" / "training" / "qwen_advisory.jsonl"
DEFAULT_OUT = ROOT / "models" / "krishi_qwen_ft"


def load_jsonl(path: Path):
    rows = []
    with path.open(encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                rows.append(json.loads(line))
    return rows


def formatting_prompts_func(examples, tokenizer):
    texts = []
    for messages in examples["messages"]:
        texts.append(
            tokenizer.apply_chat_template(
                messages,
                tokenize=False,
                add_generation_prompt=False,
            )
        )
    return {"text": texts}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, default=DEFAULT_DATA)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument(
        "--base-model",
        default="unsloth/Qwen2.5-1.5B-Instruct",
        help="Lightweight base (also try Qwen2.5-3B-Instruct if VRAM allows)",
    )
    parser.add_argument("--max-seq-length", type=int, default=2048)
    parser.add_argument("--batch-size", type=int, default=2)
    parser.add_argument("--grad-accum", type=int, default=4)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--epochs", type=float, default=1.0)
    parser.add_argument("--steps", type=int, default=0, help="If >0, caps max_steps")
    parser.add_argument("--lora-r", type=int, default=16)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    if not args.data.exists():
        raise SystemExit(f"Dataset missing: {args.data}\nRun: python -m agentic_ai.qwen.finetune.build_dataset")

    try:
        from unsloth import FastLanguageModel
        from datasets import Dataset
        from trl import SFTTrainer, SFTConfig
    except ImportError as e:
        raise SystemExit(
            "Unsloth is not available on this machine (needs NVIDIA CUDA GPU).\n\n"
            "Do NOT run push_to_hub until training finishes.\n\n"
            "Use Google Colab instead:\n"
            "  1. Open notebooks/finetune_qwen_unsloth_colab.ipynb in Colab\n"
            "  2. Runtime -> Change runtime type -> T4 GPU\n"
            "  3. Upload data/training/qwen_advisory.jsonl\n"
            "  4. Train, then set HF_REPO = 'Veeda241/krishi-anuman-qwen-1.5b' and upload\n\n"
            "Optional (only on a CUDA PC):\n"
            "  pip install -r agentic_ai/qwen/finetune/requirements-finetune.txt\n"
            f"Original error: {e}"
        ) from e

    rows = load_jsonl(args.data)
    print(f"Loaded {len(rows)} chat examples from {args.data}")

    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=args.base_model,
        max_seq_length=args.max_seq_length,
        dtype=None,
        load_in_4bit=True,
    )
    model = FastLanguageModel.get_peft_model(
        model,
        r=args.lora_r,
        target_modules=[
            "q_proj", "k_proj", "v_proj", "o_proj",
            "gate_proj", "up_proj", "down_proj",
        ],
        lora_alpha=args.lora_r,
        lora_dropout=0.0,
        bias="none",
        use_gradient_checkpointing="unsloth",
        random_state=args.seed,
    )

    ds = Dataset.from_list(rows)
    ds = ds.map(
        lambda batch: formatting_prompts_func(batch, tokenizer),
        batched=True,
        remove_columns=ds.column_names,
    )

    args.out.mkdir(parents=True, exist_ok=True)
    lora_dir = args.out / "lora"
    merged_dir = args.out / "merged"

    sft_kwargs = dict(
        output_dir=str(args.out / "checkpoints"),
        per_device_train_batch_size=args.batch_size,
        gradient_accumulation_steps=args.grad_accum,
        learning_rate=args.lr,
        logging_steps=5,
        warmup_ratio=0.05,
        seed=args.seed,
        optim="adamw_8bit",
        fp16=False,
        bf16=True,
        report_to="none",
    )
    if args.steps and args.steps > 0:
        sft_kwargs["max_steps"] = args.steps
    else:
        sft_kwargs["num_train_epochs"] = args.epochs

    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        train_dataset=ds,
        dataset_text_field="text",
        max_seq_length=args.max_seq_length,
        packing=False,
        args=SFTConfig(**sft_kwargs),
    )
    try:
        trainer.train()
    except TypeError:
        # Older/newer TRL variants: retry with minimal TrainingArguments-style config
        from transformers import TrainingArguments

        ta = TrainingArguments(
            output_dir=str(args.out / "checkpoints"),
            per_device_train_batch_size=args.batch_size,
            gradient_accumulation_steps=args.grad_accum,
            learning_rate=args.lr,
            logging_steps=5,
            warmup_ratio=0.05,
            seed=args.seed,
            num_train_epochs=args.epochs if not args.steps else 1,
            max_steps=args.steps if args.steps else -1,
            report_to="none",
        )
        trainer = SFTTrainer(
            model=model,
            tokenizer=tokenizer,
            train_dataset=ds,
            dataset_text_field="text",
            args=ta,
        )
        trainer.train()
    model.save_pretrained(str(lora_dir))
    tokenizer.save_pretrained(str(lora_dir))
    print(f"Saved LoRA adapters -> {lora_dir}")

    # Merge for simple HF / vLLM serving
    FastLanguageModel.for_inference(model)
    try:
        model.save_pretrained_merged(
            str(merged_dir),
            tokenizer,
            save_method="merged_16bit",
        )
        print(f"Saved merged 16-bit model -> {merged_dir}")
    except Exception as e:
        print(f"Merge skipped ({e}). You can still push LoRA from {lora_dir}")

    # Optional GGUF for Ollama (if Unsloth supports on this install)
    gguf_dir = args.out / "gguf"
    try:
        model.save_pretrained_gguf(str(gguf_dir), tokenizer, quantization_method="q4_k_m")
        print(f"Saved GGUF -> {gguf_dir}")
    except Exception as e:
        print(f"GGUF export skipped ({e}). Use llama.cpp convert later if needed.")

    print("\nNext: python -m agentic_ai.qwen.finetune.push_to_hub --repo YOUR_USER/krishi-anuman-qwen-1.5b")


if __name__ == "__main__":
    main()
