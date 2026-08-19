# FINAL_AUDIT — KRISHI-ANUMAN-X harden + neural RAG + SSR weights

Date: 2026-08-15  
Scope: Align repo to project MD; then complete Neural RAG and real HSCNN+/WASSaTT weights.

---

## A — Implemented and verified

| Item | Evidence |
|------|----------|
| Six-stage pipeline | `POST /api/pipeline/run` → `stage_1`…`stage_6` |
| Tabular KAN primary | LIVE Stage-4 |
| **Neural RAG** | `sentence-transformers/all-MiniLM-L6-v2`; smoke: irrigation / rice blast blight dense scores |
| **HSCNN+ weights** | `ai/spectral_ai/hscnn_plus/weights/hscnn_plus.pt` → `loaded=True`, `backend=pytorch_weights` |
| **WASSaTT weights** | `ai/spectral_ai/wassatt/weights/wassatt.pt` → `loaded=True`, `backend=pytorch_weights` |
| Twin / What-If / Qwen honesty | Harden pass retained |

Retrain SSR: `python -m ai.spectral_ai.train_ssr_weights --steps 80`

---

## B — Working as demo / architecture

- Multimodal late fusion, Bi-LSTM temporal — architecture-demo
- Intervention ranker — heuristic what-if
- Neural RAG falls back to lexical if `sentence-transformers` missing

---

## C — Stub

| Component | Notes |
|-----------|--------|
| Satellite / Bhuvan | Simulated Sentinel — Bhuvan not live |
| Bhashini | Optional keys |
| Qwen without Ollama/vLLM | Offline fallback (`qwen_live: false`) |

---

## D — Archived / inactive

| Model | Status |
|-------|--------|
| AgriSens RF | ARCHIVED |
| XGBoost | INACTIVE |

---

## E — Still open (not claimed done)

| Area | Notes |
|------|--------|
| Live Bhuvan WMS | Future |
| Edge offline queue | Future |
| Upstream ngchc paper checkpoint | We ship **in-repo trained** PyTorch HSCNN+/WASSaTT weights (synthetic RGB→spectrum), not the original paper dump |

---

## F — Manual setup

```bash
pip install -r requirements.txt
python -m ai.spectral_ai.train_ssr_weights --steps 80   # if .pt missing
python -m backend.main
cd frontend && npm run dev
```

First neural RAG start downloads MiniLM (~90MB) once.
