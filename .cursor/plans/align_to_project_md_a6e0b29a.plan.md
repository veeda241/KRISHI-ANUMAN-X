---
name: Align to Project MD
overview: Audit-first hardening of the existing KRISHI-ANUMAN-X repo so POST /api/pipeline/run and the six UI pages behave like KRISHI-ANUMAN-X_PROJECT.md + BUILD_INVENTORY.md. No redesign, no stack drift, no edits to the project MD, no Section-18 future features.
todos:
  - id: audit-checklist
    content: "Phase 0: Full repo audit — imports, pipeline path, FE APIs, registry; write internal gap checklist"
    status: in_progress
  - id: pipeline-stages
    content: Wire six-stage pipeline with structured stage_1..stage_6 response; correct order; honest status
    status: pending
  - id: twin-verify-action
    content: Connect KAN→twin update→RAG verify→confidence→what-if→optimize→Qwen advisory
    status: pending
  - id: frontend-shared-run
    content: All pages consume SAME pipeline run via pipelineStore; Demo Mode walkthrough
    status: pending
  - id: qwen-honest
    content: Qwen via model_client only; offline fallback + explicit live_unavailable flag
    status: pending
  - id: smoke-tests
    content: Run API/RAG/twin/FE smoke + demo flow; produce final A–F audit
    status: pending
isProject: false
---

# Complete KRISHI-ANUMAN-X (harden existing — no redesign)

## Authoritative specs (do not rewrite)

1. [KRISHI-ANUMAN-X_PROJECT.md](KRISHI-ANUMAN-X_PROJECT.md) — **never modify**
2. [BUILD_INVENTORY.md](BUILD_INVENTORY.md)
3. This plan

## Hard rules

- Do **not** redesign architecture, replace stack, or invent completed functionality.
- Do **not** implement non-goals: live Bhuvan, neural RAG, real HSCNN+/WASSaTT weights, edge queue/sync, hardware/IoT/drone.
- Do **not** introduce Next.js, Firebase, MongoDB, Redis, LangChain, Pinecone, Weaviate.
- Preserve: HSCNN+/WASSaTT → spectral features → late fusion → **Tabular KAN** → twin → Agentic RAG → confidence → What-If → optimization → Qwen → Advisory.
- KAN primary; XGBoost inactive; RF archived.
- Qwen generation **only** via [agentic_ai/qwen/model_client.py](agentic_ai/qwen/model_client.py).

## Target pipeline order (must match)

```mermaid
flowchart TD
  s1[Stage1_Acquisition]
  s2[Stage2_Features]
  s3[Stage3_LateFusion]
  s4[Stage4_TabularKAN]
  twin[FarmDigitalTwin]
  s5[Stage5_AgenticRAG_Verify]
  conf[Confidence_Conflict]
  whatif[WhatIf_Simulation]
  opt[Intervention_Optimization]
  qwen[QwenAgriAgent]
  adv[FarmerAdvisory]
  s1 --> s2 --> s3 --> s4 --> twin --> s5 --> conf --> whatif --> opt --> qwen --> adv
```

Spectral cores unchanged:

- RGB → HSCNN+/WASSaTT (architecture/demo engines OK) → ~31-band → features; MCARI/VARI on visible path
- MSI → NDVI/NDRE/NDWI where NIR exists (never claim phone RGB is NIR)

---

## Phase 0 — Repository audit (before any feature edits)

Inspect packages: `backend/`, `frontend/`, `ai/`, `agentic_ai/`, `digital_twin/`, `simulation/`, `optimization/`, `knowledge_base/`, `database/`, `data/`, `evaluation/`, `tests/`, `deployment/`.

Trace:

- Imports from [backend/main.py](backend/main.py)
- Execution of `POST /api/pipeline/run` in [backend/api/pipeline.py](backend/api/pipeline.py)
- Frontend calls in [frontend/src/services/api.js](frontend/src/services/api.js) + [pipelineStore.js](frontend/src/services/pipelineStore.js)

Produce an **internal gap checklist** covering: broken imports, dead paths, disconnected modules, placeholder outputs, wrong stage order, FE/BE mismatches, registry honesty.

**Known starting findings (to verify, not assume):**

- Pipeline already imports KAN, fusion, twin, optimizer, agricultural_agent — but response shape may not expose `stage_1`…`stage_6` for all pages.
- Registry currently uses mixed labels (`demo_engine`, `trained`, `optional_llm`); must normalize to **LIVE / ARCHITECTURE-DEMO / STUB / ARCHIVED / INACTIVE**.
- KAN must be labeled **LIVE / Primary** (not demo fluff); HSCNN+/WASSaTT remain **ARCHITECTURE-DEMO**.
- Qwen offline fallback exists but may not expose `qwen_live: false` clearly to UI.
- What-If / Risk / Zone pages may still use partial twin or unrelated fetches instead of last pipeline run.

Do not rewrite modules that already work; only reconnect and structure.

---

## Phase 1 — Six-stage pipeline + API contract

Harden [backend/api/pipeline.py](backend/api/pipeline.py) so one run returns structured stages (adapt existing schemas; do not blindly replace):

```text
run_id
stage_1_acquisition   { image, soil, weather, satellite, farm }
stage_2_features      { spectral, msi|rgb_path, weather_14d, soil }
stage_3_fusion        { embedding/vector, fusion_score from encoders }
stage_4_prediction    { model: Tabular KAN, risks, yield_style }
stage_5_verification  { initial_prediction, evidence, conflict, confidence, verified_prediction }
stage_6_action        { digital_twin, what_if, optimization, advisory }
```

### Stage details

| Stage | Connect existing | Rules |
|------:|------------------|-------|
| 1 | twin snapshot, weather/soil services, [satellite_service.py](backend/services/satellite_service.py) stub, RGB upload | No live Bhuvan |
| 2 | reconstruct_spectrum, MCARI/VARI vs NDVI/NDRE/NDWI, temporal forecast | Dual-path honesty |
| 3 | image/spectral/weather/soil encoders → [fusion.py](ai/multimodal/fusion.py) | Deterministic vector for KAN; no orphan fake score |
| 4 | [kan_model.py](ai/prediction/kan_model.py) only | Consume fusion; no XGB primary; no RF |
| 5 | Prediction → retrieve → rerank → compare → conflict → confidence | Lexical RAG only; insufficient evidence → say so |
| 6 | Twin update → simulation scenarios → [optimizer](optimization/optimizer.py) → Qwen on verified+evidence+sim | Explicit fallbacks |

Also keep working: `GET /api/pipeline/last`, `GET /api/models`, prediction/spectral/simulation/advisory/farm/zone/weather APIs.

Pipeline must not crash if Qwen/Bhashini/weights missing — explicit `status` / fallback fields, no silent fake science.

---

## Phase 2 — Digital Twin + What-If + Optimization

- Update zone-wise twin state from Stage 4/5: crop health, spectral, soil, weather, disease/pest/water stress, histories ([digital_twin/](digital_twin/)).
- What-If scenarios via [simulation/](simulation/): no_action, irrigation, fertilizer, targeted treatment.
- Rank with existing optimization; expose health effect, risk change, resource need, ranking — no fabricated science.
- Frontend What-If must call real APIs / last-run `stage_6_action`, not UI-only mocks.

---

## Phase 3 — Qwen Agri Agent

- Sole path: [model_client.py](agentic_ai/qwen/model_client.py).
- Prompt = verified structured data + RAG evidence + sim/opt result → farmer narrative (explain system output; do not invent diagnosis).
- Config: HF `Veeda241/krishi-anuman-qwen-1.5b`, local `krishi_qwen_ft/LORA/`, Ollama/vLLM OpenAI-compatible.
- If server down: offline fallback + **`qwen_live: false`** (or equivalent) so UI never pretends LLM generated it.

---

## Phase 4 — Frontend (React/Vite only)

Keep routes: `/`, `/dashboard`, `/farm-map`, `/zone-monitoring`, `/risk`, `/what-if`, `/advisory` (+ auth).

**Same pipeline run everywhere** via [pipelineStore.js](frontend/src/services/pipelineStore.js) (and last-run API). No unrelated hard-coded page data.

| Page | Must show |
|------|-----------|
| Dashboard | Farm overview, health, risk summary, registry (LIVE/ARCHITECTURE-DEMO/STUB/ARCHIVED/INACTIVE), pipeline status, Demo Mode |
| Farm Map | RGB upload/samples, spectrum viz, MCARI/VARI path, MSI path note, disease evidence; no false “real HSI camera” claim |
| Zone Monitoring | Zones, health, spectral, weather history, soil, risk, trends from twin/pipeline |
| Risk | KAN heads; INITIAL vs VERIFIED; confidence, conflict, RAG evidence |
| What-If | Current state, 4 scenarios, outcomes, ranked interventions from real modules |
| Advisory | Verified risk, evidence, action/timing/safety, sources, Qwen narrative or explicit offline fallback, language/TTS |

Demo order: Dashboard → Demo Mode → Farm Map → Zone → Risk → What-If → Advisory.

---

## Phase 5 — Honest model registry

Normalize statuses to: **LIVE | ARCHITECTURE-DEMO | STUB | ARCHIVED | INACTIVE**.

| Model | Status |
|-------|--------|
| Tabular KAN | LIVE (Primary) |
| PlantVillage CNN | LIVE when weights load, else explicit fallback |
| HSCNN+ / WASSaTT | ARCHITECTURE-DEMO |
| Multimodal fusion / Bi-LSTM | ARCHITECTURE-DEMO |
| Agentic RAG (lexical) | LIVE heuristic / ARCHITECTURE-DEMO as appropriate — never “neural” |
| Qwen | LIVE only if server answers; else STUB/offline |
| Satellite | STUB (simulated Sentinel) |
| Bhashini | STUB without keys |
| XGBoost | INACTIVE |
| Random Forest | ARCHIVED |

Never label demo engines as Production / Trained / Real-time unless proven.

---

## Phase 6 — Testing + final audit

Run before done:

1. Backend import test  
2. `GET /api/models`  
3. `POST /api/pipeline/run`  
4. `GET /api/pipeline/last`  
5. Prediction / spectral / simulation / advisory APIs  
6. RAG retrieval test  
7. Digital Twin update test  
8. Frontend build + route smoke  
9. Full Demo Mode walkthrough  

Then produce concise audit:

- A Implemented and verified  
- B Working as demo/architecture  
- C Stub  
- D Archived  
- E Still broken (file, problem, fix, verification)  
- F Required manual setup (e.g. Ollama for live Qwen)

Update [README.md](README.md) only if needed for install/env/Qwen/demo/limitations. **Do not touch** `KRISHI-ANUMAN-X_PROJECT.md`.

---

## Deliverable

Existing repo hardened so it **behaves like** the documented KRISHI-ANUMAN-X architecture end-to-end, with honest statuses and a single shared pipeline run across the judge demo — identity preserved, no greenfield rewrite.
