# KRISHI-ANUMAN-X — Full Build Inventory

**Problem:** SIH 25099 — *AI-powered monitoring of crop health, soil condition, and pest risks using multispectral/hyperspectral imaging and sensor data* (MathWorks India · Agriculture / FoodTech & Rural).

**Product name:** KRISHI-ANUMAN-X (formerly AgriPulse AI)

This document lists **what has been built** in the repository: architecture, modules, UI, APIs, models, data, and known demo vs production status.

---

## 1. One-line summary

End-to-end farm decision stack: **RGB/MSI → spectral features → multimodal fusion → Tabular KAN risk → agentic RAG verification → digital twin / What-If → farmer advisory (fine-tuned Qwen + vernacular UI)**.

---

## 2. Six-stage pipeline (implemented)

| Stage | Name | What was built | Location |
|------:|------|----------------|----------|
| 1 | Data acquisition | RGB upload, sample images, soil/weather twin, simulated satellite stub | `backend/api/pipeline.py`, `data/raw/`, `digital_twin/` |
| 2 | Feature extraction | HSCNN+/WASSaTT SSR engines; MCARI/VARI (RGB path); NDVI/NDRE (MSI path); Bi-LSTM-style 14-day weather | `ai/spectral_ai/`, `ai/feature_engineering/`, `ai/temporal/` |
| 3 | Multimodal fusion | Late fusion of spatial / spectral / weather / soil | `ai/multimodal/` |
| 4 | Predictive risk | **Tabular KAN** (live Stage-4; RF archived) | `ai/prediction/kan_model.py` |
| 5 | Agentic verification | RAG retrieve + rerank + confidence / conflict checks | `agentic_ai/rag/`, `agentic_ai/verification/` |
| 6 | Action layer | Digital twin, What-If optimizer, Qwen narrative, Bhashini stub | `digital_twin/`, `simulation/`, `optimization/`, `agentic_ai/qwen/` |

**Demo API:** `POST /api/pipeline/run` · `GET /api/pipeline/last` · `GET /api/models`

---

## 3. Backend (FastAPI)

**Entry:** `backend/main.py` (also launched via legacy thin `app.py`)

| Area | Built | Paths |
|------|-------|-------|
| Config | Paths for disease/pest weights, upload dir, Qwen/Bhashini/OpenWeather env | `backend/config.py` |
| Pipeline + model registry | End-to-end run, stage timings, registry badges | `backend/api/pipeline.py` |
| Predictions / risk | Risk API with KAN primary | `backend/api/predictions.py` |
| Advisory | Farmer advisories + seasonal calendar hooks | `backend/api/advisory.py` |
| Spectral | Spectrum reconstruct endpoints | `backend/api/spectral.py` |
| Simulation / What-If | Scenario simulation API | `backend/api/simulation.py` |
| Farms / zones / images / weather / auth | Supporting CRUD-style APIs | `backend/api/*.py` |
| Legacy RF | Quiet crop recommend only | `backend/api/legacy.py` |
| Weather service | OpenWeather integration + **actionable** advisory rules engine | `backend/services/weather_service.py` |
| Soil service | Soil helpers | `backend/services/soil_service.py` |
| Satellite service | **Stub** (Sentinel-2 simulated; **not** live ISRO Bhuvan yet) | `backend/services/satellite_service.py` |
| Bhashini service | Translation stub (hi/or/… listed; needs API keys) | `backend/services/bhashini_service.py` |
| Schemas | Pydantic farm / prediction / advisory models | `backend/schemas/` |

**Default ports:** API `http://localhost:5000` · Docs `/docs`

---

## 4. AI / ML modules

### 4.1 Spectral AI

| Component | Role | Status |
|-----------|------|--------|
| HSCNN+ | RGB → ~31-band SSR (400–700 nm) | Architecture / demo engine (`ai/spectral_ai/hscnn_plus/`) |
| WASSaTT | Alternate SSR path | Architecture / demo engine (`ai/spectral_ai/wassatt/`) |
| Spectral reconstruction / validation | Orchestration + checks | `ai/spectral_ai/` |

### 4.2 Feature engineering

| Index / feature | Path | Notes |
|-----------------|------|-------|
| MCARI, VARI | RGB / visible SSR | Phone IR-cut → no physical NIR |
| NDVI, NDRE, NDWI | MSI / NIR path | When NIR available |
| Soil / weather / spectral helpers | `ai/feature_engineering/` | Dual-path flag in pipeline |

### 4.3 Multimodal encoders + fusion

- `ai/multimodal/image_encoder.py`
- `ai/multimodal/spectral_encoder.py`
- `ai/multimodal/weather_encoder.py`
- `ai/multimodal/soil_encoder.py`
- `ai/multimodal/fusion.py` — late fusion vector + score

### 4.4 Prediction

| Model | Role | Status |
|-------|------|--------|
| **Tabular KAN** | Stage-4 risk + stress heads (fungal, water, nutrient, pest) + yield-style head | **Live** |
| XGBoost slot | Optional future booster | Stub / inactive |
| RandomForest (AgriSens) | Crop recommend | **Archived** → `ai/prediction/_legacy/` |

### 4.5 Temporal

- Bi-LSTM-branded 14-day weather / NDVI-style forecasting helpers — `ai/temporal/forecasting.py`, `cnn_lstm.py`, `temporal_transformer.py`

### 4.6 Vision classifiers

| Model | Role | Status |
|-------|------|--------|
| PlantVillage CNN | Leaf disease evidence | **LOADED** when `.pt` present under Plant-Disease-Detection |
| Pest ViT / predictor | Pest class | Loader present; needs weights |

### 4.7 Multispectral helpers

- Band selection, MSI analysis, spectral indices — `ai/multispectral/`

---

## 5. Digital twin, simulation, optimization

| Package | Built |
|---------|--------|
| `digital_twin/` | Farm / zone state, health & risk history, state updater |
| `simulation/` | Irrigation, fertilizer, treatment, no-action, scenario engine |
| `optimization/` | Constraints, objective, intervention ranker, optimizer |

Used by **What-If** UI and simulation APIs.

---

## 6. Agentic AI (RAG + verification + LLM)

### 6.1 Agents

- `AgriculturalAgent` — advisories + verification + RAG in one call  
- `VerificationAgent` — conflicts, evidence, confidence  
- `RecommendationAgent` — retrieve → rerank → LLM narrative  

### 6.2 RAG

| Piece | Implementation |
|-------|----------------|
| Knowledge load | Markdown under `knowledge_base/` |
| Embeddings | **Lexical** bag-of-words (offline; not neural embeddings yet) |
| Retriever | Cosine over token counts |
| Reranker | Lightweight score adjust |

**Sources include:** ICAR crop advisory, IPM guidelines, disease notes (late blight, rice blast/blight), rice/wheat/cotton notes, irrigation / nutrient guides.

### 6.3 Verification

- Conflict detector, evidence validator, confidence engine, prediction checker — `agentic_ai/verification/`

### 6.4 Qwen advisory LLM

| Piece | Built |
|-------|--------|
| OpenAI-compatible client | Talks to Ollama / vLLM / HF-style `/v1/chat/completions` |
| Prompts | Actionable format: risk + timed action + safety |
| Offline fallback | Fixed string if no server |
| **Fine-tune toolkit** | Dataset builder, Unsloth train, HF push, Modelfile, Colab notebook |
| **HF model uploaded** | [Veeda241/krishi-anuman-qwen-1.5b](https://huggingface.co/Veeda241/krishi-anuman-qwen-1.5b) (LoRA adapters) |
| Local weights | `krishi_qwen_ft/LORA/` (complete); `merged/` may be incomplete downloads |

**Note:** App generation uses the HTTP client; local PEFT auto-load is planned but not required if Ollama/vLLM serves the FT model.

Fine-tune docs: `agentic_ai/qwen/finetune/README.md`  
Colab: `notebooks/finetune_qwen_unsloth_colab.ipynb`  
Training JSONL: `data/training/qwen_advisory.jsonl` (~198 examples)

---

## 7. Frontend (React + Vite)

### Live hackathon navigation (six areas + auth)

| Route / area | Page | Purpose |
|--------------|------|---------|
| `/` | Landing | Product entry |
| Auth | Login / SignUp | Session UI |
| `/dashboard` | Dashboard | KPIs, **Demo Mode**, model registry |
| `/farm-map` | Farm Map | RGB upload, SSR spectrum, MCARI/VARI path, disease evidence |
| `/zone-monitoring` | Zone Monitoring | Zones, dual-path indices, weather history |
| `/risk` | Risk Visualization | Fusion · KAN · Bi-LSTM badges, stress probs |
| `/what-if` | What-If | Ranked interventions / simulation |
| `/advisory` | Farmer Advisory | Verified cards, RAG sources, TTS, language, offline cache |

### Shared UI / services

- `PipelineStrip`, `ModelCard`, charts  
- `api.js` — FastAPI client  
- `pipelineStore.js` — last pipeline run for cross-page continuity  
- `offline.js` — localStorage cache + online badge (read-cache offline)  
- `translations.js` + `voice.js` — vernacular / TTS hooks  
- PWA pieces: `public/sw.js`, `manifest.json`

### Sample assets

- `data/raw/rgb/samples/` and `frontend/public/samples/` (healthy / stressed / mottled)

---

## 8. Data, knowledge, database, deployment

| Area | Built |
|------|--------|
| `data/raw/{rgb,msi,hsi,satellite,soil,weather}/` | Folder layout + samples |
| `data/training/qwen_advisory.jsonl` | FT dataset |
| `data/processed/`, `data/validation/` | Placeholders |
| `knowledge_base/` | ICAR, IPM, disease, crop markdown |
| `database/` | SQL schemas, migrations seed, PostGIS/Postgres READMEs |
| `deployment/` | Docker / GPU / model-serving notes |
| Root `Dockerfile`, `docker-compose.yml` | Backend + frontend compose |
| `evaluation/` | Classification / forecasting / RAG / spectral metric stubs |
| `tests/` | Health, indices, RAG retriever, advisory, simulation tests |
| `.env.example` | OpenWeather, Bhashini, Qwen, HF token placeholders |

---

## 9. Model registry (honest status)

| Model | Role | Status in demo |
|-------|------|----------------|
| PlantVillage CNN | Disease evidence | **LOADED** (if weights on disk) |
| HSCNN+ / WASSaTT | SSR | Architecture / demo engine |
| Tabular KAN | Risk | Architecture / demo engine (live Stage-4) |
| Bi-LSTM 14-day | Weather embedding | Architecture / demo engine |
| Multimodal fusion | Late fusion | Demo engine |
| Agentic RAG | Retrieve + verify | Heuristic lexical RAG |
| Qwen 1.5B FT (LoRA) | Narrative | On HF; needs serve (Ollama/vLLM) or PEFT load |
| XGBoost | Optional | Inactive |
| AgriSens RF | Crop recommend | Archived (`/api/legacy/...`) |
| Bhuvan WMS | LULC map | **Not integrated yet** (satellite stub only) |
| Pest weights | Pest ViT | Often missing |

---

## 10. Problem-statement alignment

| PS requirement | How the build addresses it |
|----------------|----------------------------|
| Crop health | Indices, zones, disease CNN, KAN stress |
| Soil condition | Soil twin + features + nutrient stress head |
| Pest risks | KAN pest head, pest predictor slot, IPM RAG |
| Multispectral / hyperspectral | SSR engines + MSI index path + dual-path UI |
| Sensor data | Weather (OpenWeather) + soil twin + Bi-LSTM |
| Actionable advisory | Rule engine + RAG + FT Qwen prompts |
| Vernacular | Translations / TTS / Bhashini stub (Odia listed) |
| Offline | Advisory cache + PWA SW (not full edge queue-sync) |

**Clarifications for judges**

- **Weather → KAN:** yes (humidity/temp/moisture drive stress heads).  
- **Bhuvan LULC → KAN weather:** no; Bhuvan is for map/LULC context if/when WMS is added.  
- **LULC PNG → HSCNN+:** scientifically incorrect; HSCNN+ is for optical RGB, not thematic maps.

---

## 11. How to run

```bash
# API
python -m backend.main
# → http://localhost:5000/docs

# UI
cd frontend && npm run dev
# → http://localhost:5173

# Or
docker-compose up --build
```

**Judge path:** Dashboard → Demo Mode → Farm Map → Zone → Risk → What-If → Advisory.

---

## 12. Fine-tuned LLM (what you completed)

1. Built advisory JSONL from `knowledge_base/`  
2. Trained lightweight **Qwen2.5-1.5B** LoRA (Unsloth / Colab)  
3. Local folder: `krishi_qwen_ft/LORA/`  
4. Published: **https://huggingface.co/Veeda241/krishi-anuman-qwen-1.5b**  
5. App expects serve via:

```env
QWEN_BASE_URL=http://localhost:11434/v1
QWEN_MODEL=krishi-qwen-1.5b
# or vLLM pointing at HF / merged weights
```

Until a server answers `/v1/chat/completions`, RAG still retrieves docs but narrative may show the **offline fallback** string.

---

## 13. Intentionally not finished / next builds

| Item | Notes |
|------|--------|
| Live ISRO Bhuvan WMS on Farm Map | Spec discussed; `satellite_service` still simulated |
| Local PEFT load of LoRA inside API | Pending (`peft` not installed on CPU box earlier) |
| Real trained HSCNN-Plus weights from upstream repo | Engine/stub path today |
| Full offline queue + Raspberry Pi edge pack | Partial PWA/cache only |
| Neural RAG embeddings | Lexical only |
| Complete `merged/` safetensors | Prefer LoRA on HF; avoid `.crdownload` junk |

---

## 14. Repository map (top level)

```
AgriPulse_AI /
├── backend/           # FastAPI
├── frontend/          # React app (6 live areas)
├── ai/                # Spectral, multimodal, KAN, temporal, models
├── agentic_ai/        # Agents, RAG, verification, Qwen + finetune
├── digital_twin/      # Plot state
├── simulation/        # What-If scenarios
├── optimization/      # Intervention ranking
├── knowledge_base/    # ICAR / IPM / disease markdown
├── data/              # Raw samples + training JSONL
├── krishi_qwen_ft/    # Local LoRA (gitignored typically)
├── notebooks/         # Colab Unsloth notebook
├── deployment/        # Docker / serving notes
├── database/          # SQL / PostGIS notes
├── evaluation/        # Metrics stubs
├── tests/             # Pytest suite
├── README.md          # Quick start + judge script
└── BUILD_INVENTORY.md # This file
```

---

## 15. License

MIT — see `LICENSE`.

---

*Generated as a full inventory of the KRISHI-ANUMAN-X hackathon build for SIH 25099 / MathWorks problem statement.*
