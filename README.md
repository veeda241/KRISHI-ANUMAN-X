# KRISHI-ANUMAN-X

Spectral super-resolution, Tabular KAN risk prediction, plot-level digital twin, and agentic RAG verification for Indian smallholder farmers — aligned with the Architecture Analysis PDF (SIH 25099).

> We demonstrate the full decision stack end-to-end. **Tabular KAN is LIVE (primary).** HSCNN+/WASSaTT load **trained PyTorch weights** when present (`ai/spectral_ai/*/weights/*.pt`). Agentic RAG uses **neural MiniLM** embeddings (lexical fallback if deps missing). Qwen is LIVE only when an OpenAI-compatible server answers; otherwise offline fallback (`qwen_live: false`). AgriSens RandomForest is **ARCHIVED**.

---

## Six-stage pipeline (PDF)

```
1. Data acquisition (RGB / MSI / weather / soil)
2. Feature extraction
   - SSR: HSCNN+ / WASSaTT → 31 bands (400–700 nm)
   - RGB path → MCARI / VARI (visible; IR-cut blocks NIR)
   - MSI path → NDVI / NDRE (native NIR)
   - Bi-LSTM 14-day weather + soil vector
3. Multimodal late fusion
4. Tabular KAN predictive risk
5. Agentic RAG verification + confidence
6. Digital twin + What-If + Qwen / Bhashini advisory
```

### Model registry

| Model | Role | Status |
|-------|------|--------|
| Tabular KAN (Stage 4) | PRIMARY late-fusion risk predictor | **LIVE** |
| PlantVillage CNN | RGB leaf disease evidence | **LIVE** if `.pt` loads, else **STUB** |
| HSCNN+ / WASSaTT | RGB → 31-band SSR | **LIVE** when `weights/*.pt` present |
| Bi-LSTM (14-day) | Microclimate embedding | **ARCHITECTURE-DEMO** |
| Multimodal Late Fusion | Spatial + spectral + weather + soil | **ARCHITECTURE-DEMO** |
| Agentic RAG (MiniLM) | Dense retrieve over `knowledge_base/` | **LIVE** (neural); lexical fallback if needed |
| Qwen 1.5B FT | Farmer narrative | **LIVE** only if Ollama/vLLM up; else **STUB** / offline |
| Satellite (simulated) | Scene metadata | **STUB** (Bhuvan not live) |
| XGBoost (optional) | Future booster slot | **INACTIVE** |
| RandomForest (AgriSens) | Crop recommend only | **ARCHIVED** — `ai/prediction/_legacy` |

---

## One-command start

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend docs: http://localhost:5000/docs

```bash
python -m backend.main   # API
cd frontend && npm run dev
```

---

## Judge walkthrough (3 minutes)

1. **Dashboard** — Honest registry (KAN **LIVE**, HSCNN+ **ARCHITECTURE-DEMO**, Qwen **STUB** until Ollama). Click **Demo Mode**.
2. **Farm Map** — Sample RGB → spectrum + **MCARI/VARI** path note (IR-cut / no physical NIR). Optional PlantVillage CNN evidence.
3. **Zone Monitoring** — Twin + dual-path indices + Bi-LSTM forecast from the **same pipeline run**.
4. **Risk** — INITIAL (KAN) vs VERIFIED (RAG), confidence, conflict, evidence.
5. **What-If** — Ranked interventions from Stage 6 (or live Simulate).
6. **Advisory** — RAG sources + narrative; badge shows **QWEN LIVE** or **QWEN OFFLINE — template fallback**.

### Panel defense (from PDF)

- **NIR on phone?** IR-cut filters block >700 nm. We use MCARI/VARI on SSR visible bands; NDVI/NDRE only on MSI/Sentinel NIR.
- **Why KAN?** Learnable edge nonlinearities for continuous microclimate × spectral interactions; spatial CNN compresses images first.
- **False positives?** Agentic RAG checks pathogen rules against 14-day humidity/temp/wetness before alerting.

### Key APIs

- `GET /api/models` · `POST /api/pipeline/run` · `GET /api/pipeline/last`
- `GET /api/risk` (KAN primary)
- `GET /api/legacy/recommend-crop` (archived RF only)

See **[FINAL_AUDIT.md](FINAL_AUDIT.md)** for the A–F verification audit.

---

## SSR weight training

```bash
python -m ai.spectral_ai.train_ssr_weights --steps 80
# → ai/spectral_ai/hscnn_plus/weights/hscnn_plus.pt
# → ai/spectral_ai/wassatt/weights/wassatt.pt
```

Neural RAG uses `sentence-transformers/all-MiniLM-L6-v2` (installed via `requirements.txt`).

## Fine-tune advisory LLM (Unsloth → Hugging Face)

Lightweight **Qwen2.5-1.5B-Instruct** for actionable farmer text:

```bash
python -m agentic_ai.qwen.finetune.build_dataset
pip install -r agentic_ai/qwen/finetune/requirements-finetune.txt   # CUDA machine
python -m agentic_ai.qwen.finetune.train_unsloth --steps 120
hf auth login
python -m agentic_ai.qwen.finetune.push_to_hub --repo YOUR_USER/krishi-anuman-qwen-1.5b
```

Point the app at your served model (see `agentic_ai/qwen/finetune/README.md`):

```env
QWEN_BASE_URL=http://localhost:11434/v1
QWEN_MODEL=krishi-qwen-1.5b
```

Without a reachable server, the pipeline still completes with `qwen_live: false` and a template narrative — the UI must not claim LLM generation.

## License

MIT — see [LICENSE](LICENSE)

---

## Full build inventory

See **[BUILD_INVENTORY.md](BUILD_INVENTORY.md)** for a complete list of modules, APIs, UI pages, models, fine-tune status, and what is demo vs production.
