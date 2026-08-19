# Fine-tune Qwen2.5-1.5B (Unsloth) → Hugging Face → KRISHI-ANUMAN-X

Lightweight advisory LLM for SIH25099. The app already talks to any OpenAI-compatible
server via `QWEN_BASE_URL` / `QWEN_MODEL`.

## Colab (no local GPU)

This Windows machine has **no CUDA**. Use Google Colab T4:

1. Open [`notebooks/finetune_qwen_unsloth_colab.ipynb`](../../notebooks/finetune_qwen_unsloth_colab.ipynb) on Colab (GPU runtime).
2. Upload `data/training/qwen_advisory.jsonl`.
3. Train → set `HF_REPO` to **your** username (e.g. `vyas/krishi-anuman-qwen-1.5b`, not `YOUR_USER/...`).
4. Push, then serve locally with vLLM/Ollama and point `.env` at that model.

Do **not** run `push_to_hub` until `models/krishi_qwen_ft/merged` (or `/lora`) exists after training.

## 1. Build dataset

```bash
python -m agentic_ai.qwen.finetune.build_dataset
# → data/training/qwen_advisory.jsonl
```

## 2. Train (CUDA GPU)

```bash
pip install -r agentic_ai/qwen/finetune/requirements-finetune.txt
# If Unsloth fails to import, follow https://github.com/unslothai/unsloth for your CUDA/torch.

python -m agentic_ai.qwen.finetune.train_unsloth --steps 120
# Outputs:
#   models/krishi_qwen_ft/lora/
#   models/krishi_qwen_ft/merged/   (16-bit merge when possible)
#   models/krishi_qwen_ft/gguf/     (optional)
```

Use `--base-model unsloth/Qwen2.5-3B-Instruct` if you have more VRAM.

## 3. Push to Hugging Face

```bash
hf auth login
# or: set HF_TOKEN=hf_...

python -m agentic_ai.qwen.finetune.push_to_hub --repo YOUR_USER/krishi-anuman-qwen-1.5b
```

## 4. Serve and wire the app

### Option A — Ollama (matches default `.env`)

```bash
# If you have GGUF from Unsloth:
# ollama create krishi-qwen-1.5b -f Modelfile

# Or pull after you publish GGUF / use a local Modelfile pointing at merged weights.
ollama serve
```

`.env`:

```env
QWEN_BASE_URL=http://localhost:11434/v1
QWEN_MODEL=krishi-qwen-1.5b
QWEN_API_KEY=local
```

### Option B — vLLM from HF repo

```bash
pip install vllm
vllm serve YOUR_USER/krishi-anuman-qwen-1.5b --port 8000
```

```env
QWEN_BASE_URL=http://localhost:8000/v1
QWEN_MODEL=YOUR_USER/krishi-anuman-qwen-1.5b
```

### Option C — Hugging Face Inference API (no local GPU)

```env
QWEN_BASE_URL=https://api-inference.huggingface.co/models/YOUR_USER/krishi-anuman-qwen-1.5b/v1
QWEN_MODEL=YOUR_USER/krishi-anuman-qwen-1.5b
QWEN_API_KEY=hf_...
# also set HF_TOKEN=hf_...
```

Restart API: `python -m backend.main`

## 5. Verify

```bash
curl http://localhost:5000/api/models
# Pipeline Demo Mode → Advisory narrative should come from your FT model
# (not the offline fallback string in model_client.py)
```

## Safety

- Never invent pesticide brand doses; training data prefers IPM + “follow label”.
- Keep RAG retrieval on; fine-tune improves style and timing language only.
