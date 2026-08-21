"""End-to-end KRISHI-ANUMAN-X pipeline + honest model registry."""
from __future__ import annotations

import os
import time
import uuid
from datetime import datetime

import numpy as np
from fastapi import APIRouter, File, Form, UploadFile
from PIL import Image

from agentic_ai.agents.agricultural_agent import agricultural_agent
from agentic_ai.qwen.model_client import qwen_client
from ai.feature_engineering.mcari import mcari
from ai.feature_engineering.ndre import ndre
from ai.feature_engineering.ndvi import ndvi
from ai.feature_engineering.ndwi import ndwi
from ai.feature_engineering.vari import vari
from ai.models.disease.predictor import disease_engine
from ai.models.pest.predictor import pest_engine
from ai.multimodal.fusion import fuse_modalities, multimodal_status
from ai.prediction.kan_model import kan_model
from ai.spectral_ai.spectral_reconstruction import reconstruct_spectrum
from ai.spectral_ai.rgb_to_hsi import spectral_engine_status
from ai.temporal.forecasting import cnn_lstm_status, forecast_ndvi
from agentic_ai.rag.embeddings import neural_status
from agentic_ai.rag.retriever import retriever as rag_retriever
from backend.config import DISEASE_MODEL_PATH, PEST_MODEL_PATH, UPLOAD_FOLDER
from backend.services.satellite_service import satellite_service
from digital_twin.state_updater import twin
from optimization.optimizer import optimize_interventions
from simulation.scenario_engine import run_scenario

router = APIRouter(tags=["pipeline"])

_LAST_RUN: dict | None = None
_QWEN_PROBE: dict | None = None


def _probe_qwen() -> dict:
    """Probe Qwen endpoint once at startup; cache result."""
    global _QWEN_PROBE
    if _QWEN_PROBE is not None:
        return _QWEN_PROBE
    try:
        result = qwen_client.probe()
        _QWEN_PROBE = result
        mode = qwen_client.status.get('mode', 'unknown')
        print(f'[qwen] Probe: {"OK" if result.get("ok") else "OFFLINE"} (mode={mode}, url={qwen_client.base_url})')
    except Exception as e:
        _QWEN_PROBE = {'ok': False, 'reason': str(e)[:200]}
        print(f'[qwen] Probe failed: {e}')
    return _QWEN_PROBE


def get_model_registry() -> list[dict]:
    """Honest statuses: LIVE | ARCHITECTURE-DEMO | STUB | ARCHIVED | INACTIVE."""
    qwen_probe = qwen_client.status
    hscnn_st = spectral_engine_status("hscnn_plus")
    wassatt_st = spectral_engine_status("wassatt")
    rag_st = neural_status()
    rag_live = rag_st.get("backend") == "sentence_transformers"
    mm_st = multimodal_status()
    cl_st = cnn_lstm_status()
    mm_live = bool(mm_st.get("loaded"))
    cl_live = bool(cl_st.get("loaded"))
    return [
        {
            "id": "hscnn_plus",
            "name": "HSCNN+",
            "role": "RGB → 31-band hyperspectral reconstruction (400–700 nm)",
            "status": "LIVE" if hscnn_st.get("loaded") else "ARCHITECTURE-DEMO",
            "loaded": bool(hscnn_st.get("loaded")),
            "backend": hscnn_st.get("backend"),
            "weights_path": hscnn_st.get("weights_path"),
            "path": "ai/spectral_ai/hscnn_plus/",
        },
        {
            "id": "wassatt",
            "name": "WASSaTT",
            "role": "Attention spectral reconstruction",
            "status": "LIVE" if wassatt_st.get("loaded") else "ARCHITECTURE-DEMO",
            "loaded": bool(wassatt_st.get("loaded")),
            "backend": wassatt_st.get("backend"),
            "weights_path": wassatt_st.get("weights_path"),
            "path": "ai/spectral_ai/wassatt/",
        },
        {
            "id": "disease_cnn",
            "name": "PlantVillage CNN",
            "role": "RGB leaf disease evidence",
            "status": "LIVE" if disease_engine.loaded else "STUB",
            "loaded": disease_engine.loaded,
            "path": DISEASE_MODEL_PATH,
        },
        {
            "id": "pest_vit",
            "name": "Pest ViT",
            "role": "Pest species classification",
            "status": "LIVE" if pest_engine.loaded else "STUB",
            "loaded": pest_engine.loaded,
            "path": PEST_MODEL_PATH,
        },
        {
            "id": "kan",
            "name": "Tabular KAN (Stage 4)",
            "role": "PRIMARY late-fusion risk predictor",
            "status": "LIVE",
            "loaded": True,
            "path": "ai/prediction/kan_model.py",
        },
        {
            "id": "xgboost",
            "name": "XGBoost (optional booster)",
            "role": "Future tabular booster — not active",
            "status": "INACTIVE",
            "loaded": False,
            "path": "ai/prediction/xgboost_model.py",
        },
        {
            "id": "random_forest",
            "name": "AgriSens RandomForest",
            "role": "Archived crop recommend only",
            "status": "ARCHIVED",
            "loaded": False,
            "path": "ai/prediction/_legacy/",
        },
        {
            "id": "bilstm",
            "name": "CNN-BiLSTM (14-day weather)" if cl_live else "Bi-LSTM (14-day weather)",
            "role": "Temporal microclimate embedding + NDVI forecast",
            "status": "LIVE" if cl_live else "ARCHITECTURE-DEMO",
            "loaded": True,
            "backend": cl_st.get("backend"),
            "weights_path": cl_st.get("weights_path"),
            "path": "ai/temporal/",
        },
        {
            "id": "multimodal_fusion",
            "name": "Multimodal Late Fusion",
            "role": "Spatial + spectral + weather + soil",
            "status": "LIVE" if mm_live else "ARCHITECTURE-DEMO",
            "loaded": True,
            "backend": mm_st.get("backend"),
            "weights_path": mm_st.get("weights_path"),
            "path": "ai/multimodal/fusion.py",
        },
        {
            "id": "rag",
            "name": "Agentic RAG (neural MiniLM)" if rag_live else "Agentic RAG (lexical fallback)",
            "role": "ICAR / guideline verification via dense embeddings",
            "status": "LIVE" if rag_live else "ARCHITECTURE-DEMO",
            "loaded": True,
            "backend": rag_st.get("backend"),
            "embedding_model": rag_st.get("model"),
            "path": "agentic_ai/rag/",
            "docs_indexed": len(getattr(rag_retriever, "docs", []) or []),
        },
        {
            "id": "qwen",
            "name": f"Qwen FT ({qwen_probe.get('model')})",
            "role": "Farmer narrative via OpenAI-compatible server",
            "status": "LIVE" if _probe_qwen().get('ok') else "STUB",
            "loaded": True,
            "path": "agentic_ai/qwen/",
            "serve": qwen_probe.get("base_url"),
            "mode": qwen_probe.get("mode"),
            "hf_repo": qwen_probe.get("hf_repo"),
        },
        {
            "id": "satellite",
            "name": f"Sentinel-2 + Bhuvan",
            "role": "Satellite scene metadata (CDSE + ISRO Bhuvan)",
            "status": "LIVE",
            "loaded": True,
            "path": "backend/services/satellite_service.py",
        },
        {
            "id": "optimizer",
            "name": "Intervention Ranker",
            "role": "What-if simulation + optimization",
            "status": "ARCHITECTURE-DEMO",
            "loaded": True,
            "path": "optimization/",
        },
    ]


def _stage(id_: str, name: str, status: str, latency_ms: float, outputs: dict) -> dict:
    return {
        "id": id_,
        "name": name,
        "status": status,
        "latency_ms": round(latency_ms, 1),
        "outputs": outputs,
    }


def _band_at(mean_spectrum: list[float], nm: float) -> float:
    n = len(mean_spectrum)
    idx = int(round((nm - 400) / 10))
    idx = max(0, min(n - 1, idx))
    return float(mean_spectrum[idx])


def _features_dual_path(mean_spectrum: list[float], feature_path: str) -> dict:
    n = len(mean_spectrum)
    if n < 10:
        return {
            "feature_path": feature_path,
            "ndvi": 0.55,
            "ndre": 0.4,
            "mcari": 0.2,
            "vari": 0.1,
            "note": "fallback defaults",
        }

    blue = _band_at(mean_spectrum, 460)
    green = _band_at(mean_spectrum, 540)
    red = _band_at(mean_spectrum, 650)
    rededge = _band_at(mean_spectrum, 700)

    out = {
        "feature_path": feature_path,
        "bands_proxy": {
            "blue": round(blue, 4),
            "green": round(green, 4),
            "red": round(red, 4),
            "rededge": round(rededge, 4),
        },
    }

    if feature_path == "rgb_visible":
        out["mcari"] = round(float(mcari(rededge, red, green)), 4)
        out["vari"] = round(float(vari(green, red, blue)), 4)
        out["ndvi"] = round(max(0.15, min(0.9, 0.45 + out["vari"] * 0.5 + out["mcari"] * 0.1)), 3)
        out["ndre"] = round(max(0.1, min(0.8, out["ndvi"] * 0.75)), 3)
        out["note"] = "Visible indices only — smartphone IR-cut filter blocks NIR (>700 nm)"
    else:
        nir = max(rededge, green * 1.2)
        out["bands_proxy"]["nir"] = round(nir, 4)
        out["ndvi"] = round(float(ndvi(nir, red)), 3)
        out["ndre"] = round(float(ndre(nir, rededge)), 3)
        out["ndwi"] = round(float(ndwi(green, nir)), 3)
        out["mcari"] = round(float(mcari(rededge, red, green)), 4)
        out["vari"] = round(float(vari(green, red, blue)), 4)
        out["note"] = "Native / simulated MSI-NIR path — NDVI/NDRE physically motivated"
    return out


@router.get("/models")
def list_models():
    return {"models": get_model_registry(), "timestamp": datetime.now().isoformat()}


@router.get("/pipeline/last")
def pipeline_last():
    if _LAST_RUN is None:
        return {"run": None}
    return {"run": _LAST_RUN}


@router.post("/pipeline/run")
async def pipeline_run(
    image: UploadFile | None = File(None),
    method: str = Form("hscnn_plus"),
    zone_id: str | None = Form(None),
    query: str | None = Form(None),
    feature_path: str | None = Form(None),
):
    global _LAST_RUN
    run_id = str(uuid.uuid4())[:8]
    stages: list[dict] = []
    disease_result = None
    filepath = None
    filename = None

    # ── Stage 1: Acquisition ──────────────────────────────────────
    t0 = time.perf_counter()
    snap0 = twin.refresh()
    soil, weather = snap0["soil"], snap0["weather"]
    farm = snap0["farm"]
    sat = satellite_service.latest_scene(lat=farm.get("lat"), lon=farm.get("lon"))

    if image is not None and image.filename:
        filename = f"pipe_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{image.filename}"
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)
        raw = await image.read()
        with open(filepath, "wb") as handle:
            handle.write(raw)
        pil = Image.open(filepath).convert("RGB").resize((128, 128))
        rgb = np.asarray(pil, dtype=np.float32) / 255.0
        source = "rgb_upload"
        path = feature_path if feature_path in ("rgb_visible", "msi_nir") else "rgb_visible"
        image_meta = {"filename": filename, "source": source, "shape": list(rgb.shape)}
    else:
        rgb = np.random.rand(64, 64, 3).astype(np.float32)
        rgb[..., 1] = np.clip(rgb[..., 1] * 0.5 + 0.45, 0, 1)
        rgb[..., 0] = np.clip(rgb[..., 0] * 0.35 + 0.15, 0, 1)
        source = "simulated_msi"
        path = feature_path if feature_path in ("rgb_visible", "msi_nir") else "msi_nir"
        image_meta = {"filename": None, "source": source, "shape": list(rgb.shape)}

    stage_1 = {
        "image": image_meta,
        "soil": soil,
        "weather": weather,
        "satellite": sat,
        "farm": farm,
    }
    stages.append(
        _stage("stage_1_acquisition", "Data Acquisition", "LIVE", (time.perf_counter() - t0) * 1000, stage_1)
    )

    # ── Stage 2: Features ─────────────────────────────────────────
    t0 = time.perf_counter()
    method = method if method in ("hscnn_plus", "wassatt") else "hscnn_plus"
    spectrum = reconstruct_spectrum(rgb, method=method)
    eng = spectral_engine_status(method)
    features = _features_dual_path(spectrum.get("mean_spectrum", []), path)
    history = twin.historical(hours=48)
    forecast = forecast_ndvi(history, horizon=7, weather=weather)
    crop_feats = {
        "ndvi": features.get("ndvi", 0.55),
        "ndre": features.get("ndre", 0.4),
        "mcari": features.get("mcari"),
        "vari": features.get("vari"),
        "lai": round(max(0.5, features.get("ndvi", 0.55) * 6), 2),
        "water_stress_index": round(max(0.1, 0.8 - features.get("ndvi", 0.55)), 2),
        "feature_path": path,
    }
    stage_2 = {
        "spectral": {
            "method": spectrum.get("method"),
            "engine_status": "LIVE" if eng.get("loaded") else "ARCHITECTURE-DEMO",
            "engine_backend": eng.get("backend"),
            "weights_loaded": eng.get("loaded"),
            "weights_path": eng.get("weights_path"),
            "wavelengths_nm": spectrum.get("wavelengths_nm"),
            "mean_spectrum": spectrum.get("mean_spectrum"),
            "bands": len(spectrum.get("wavelengths_nm") or []),
        },
        "msi" if path == "msi_nir" else "rgb_path": features,
        "weather_14d": forecast.get("bilstm", forecast),
        "soil": soil,
        "feature_path": path,
    }
    stages.append(
        _stage(
            "stage_2_features",
            "Feature Extraction (HSCNN+/WASSaTT + indices)",
            "LIVE" if eng.get("loaded") else "ARCHITECTURE-DEMO",
            (time.perf_counter() - t0) * 1000,
            {
                "feature_path": path,
                "bands": stage_2["spectral"]["bands"],
                "note": features.get("note"),
                "engine_backend": eng.get("backend"),
            },
        )
    )

    # ── Stage 3: Fusion ───────────────────────────────────────────
    t0 = time.perf_counter()
    fusion = fuse_modalities(
        crop=crop_feats,
        spectrum=spectrum.get("mean_spectrum", []),
        weather=weather,
        soil=soil,
    )
    mm_status = multimodal_status()
    stage_3 = {
        "embedding": fusion.get("embedding"),
        "fusion_score": fusion.get("fusion_score"),
        "risk_hint": fusion.get("risk"),
        "dim": len(fusion.get("embedding") or []),
        "status": "LIVE" if mm_status.get("loaded") else "ARCHITECTURE-DEMO",
        "backend": fusion.get("backend") or mm_status.get("backend"),
    }
    stages.append(
        _stage(
            "stage_3_fusion",
            "Multimodal Late Fusion",
            "LIVE" if mm_status.get("loaded") else "ARCHITECTURE-DEMO",
            (time.perf_counter() - t0) * 1000,
            stage_3,
        )
    )

    # ── Stage 4: Tabular KAN ──────────────────────────────────────
    t0 = time.perf_counter()
    risk = kan_model.predict_risk(
        fusion=fusion,
        crop=crop_feats,
        soil=soil,
        weather=weather,
        features=features,
    )
    kan_yield = kan_model.predict_yield(
        ndvi=float(features.get("ndvi", 0.55)),
        moisture=float(soil.get("moisture", 45)),
        n=float(soil.get("nitrogen", 40)),
    )
    stage_4 = {
        "model": "Tabular KAN",
        "status": "LIVE",
        "risks": {
            "overall": risk.get("risk"),
            "score": risk.get("score"),
            "crop_health": risk.get("crop_health"),
            "probabilities": risk.get("probabilities"),
            "primary_stressor": risk.get("primary_stressor"),
        },
        "yield_t_ha": kan_yield,
    }
    stages.append(
        _stage("stage_4_prediction", "Tabular KAN Risk", "LIVE", (time.perf_counter() - t0) * 1000, stage_4)
    )

    if filepath and filename:
        t0 = time.perf_counter()
        disease_result = disease_engine.predict(filepath, filename)
        stages.append(
            _stage(
                "disease_cnn",
                "PlantVillage CNN",
                "LIVE" if disease_engine.loaded else "STUB",
                (time.perf_counter() - t0) * 1000,
                {
                    "disease": disease_result.get("disease"),
                    "confidence": disease_result.get("confidence"),
                    "model_used": disease_result.get("model_used"),
                },
            )
        )

    # Digital twin update (after KAN, before / with verification)
    zones = snap0["zones"]
    zone = next(
        (z for z in zones if z["id"] == zone_id),
        zones[0] if zones else {"ndvi": features.get("ndvi", 0.5), "moisture": 40, "area_hectares": 3, "id": "zone_A"},
    )
    twin_state = twin.apply_prediction(
        zone_id=zone.get("id"),
        crop_feats=crop_feats,
        risk=risk,
        features=features,
        soil=soil,
        weather=weather,
    )

    # ── Stage 5: Agentic verification ─────────────────────────────
    t0 = time.perf_counter()
    q = query or f"crop risk {risk['risk']} {risk.get('primary_stressor')} irrigation disease advisory"
    if not isinstance(q, str):
        q = str(q) if q is not None else "crop health irrigation disease advisory"
    agent = agricultural_agent.advise(
        weather=weather, soil=soil, crop=crop_feats, query=q, prediction=risk
    )
    verification = agent["verification"]
    rag = agent["rag"]
    stage_5 = {
        "initial_prediction": verification.get("initial_prediction"),
        "evidence": verification.get("evidence"),
        "evidence_score": verification.get("evidence_score"),
        "conflict": verification.get("conflict"),
        "confidence": verification.get("confidence"),
        "verified_prediction": verification.get("verified_prediction"),
        "qwen_live": rag.get("qwen_live", False),
        "evidence_status": rag.get("evidence_status"),
    }
    stages.append(
        _stage(
            "stage_5_verification",
            "Agentic RAG Verification",
            "LIVE",
            (time.perf_counter() - t0) * 1000,
            {
                "verified": verification.get("verified"),
                "confidence": verification.get("confidence"),
                "sources": len(rag.get("sources") or []),
                "qwen_live": rag.get("qwen_live", False),
            },
        )
    )

    # ── Stage 6: Action (what-if + optimize + advisory) ───────────
    t0 = time.perf_counter()
    what_if = {
        "scenarios": [
            run_scenario("no_action", zone),
            run_scenario("irrigation", zone, water_mm=20),
            run_scenario("fertilizer", zone, fertilizer_kg_ha=35),
            run_scenario("treatment", zone, treatment="ipm"),
        ]
    }
    interventions = optimize_interventions(zone)
    advisory_block = {
        "narrative": rag.get("narrative"),
        "qwen_live": rag.get("qwen_live", False),
        "qwen_source": rag.get("qwen_source"),
        "qwen_model": rag.get("qwen_model"),
        "sources": rag.get("sources"),
        "advisories": agent.get("advisories"),
        "verified_risk": verification.get("verified_prediction"),
        "confidence": verification.get("confidence"),
    }
    stage_6 = {
        "digital_twin": twin_state,
        "what_if": what_if,
        "optimization": interventions,
        "advisory": advisory_block,
    }
    stages.append(
        _stage(
            "stage_6_action",
            "Digital Twin + What-If + Qwen Advisory",
            "LIVE" if rag.get("qwen_live") else "ARCHITECTURE-DEMO",
            (time.perf_counter() - t0) * 1000,
            {
                "recommended": interventions.get("recommended", {}).get("scenario"),
                "qwen_live": rag.get("qwen_live", False),
            },
        )
    )

    models = get_model_registry()
    for m in models:
        if m["id"] == "qwen":
            m["status"] = "LIVE" if rag.get("qwen_live") else "STUB"
            m["qwen_live"] = bool(rag.get("qwen_live"))

    result = {
        "run_id": run_id,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "feature_path": path,
        # Structured stages (spec)
        "stage_1_acquisition": stage_1,
        "stage_2_features": stage_2,
        "stage_3_fusion": stage_3,
        "stage_4_prediction": stage_4,
        "stage_5_verification": stage_5,
        "stage_6_action": stage_6,
        # Compat for existing frontend
        "stages": stages,
        "spectrum": {
            "method": spectrum.get("method"),
            "wavelengths_nm": spectrum.get("wavelengths_nm"),
            "mean_spectrum": spectrum.get("mean_spectrum"),
        },
        "features": features,
        "fusion": fusion,
        "risk": risk,
        "kan_yield_t_ha": kan_yield,
        "forecast": forecast,
        "twin": twin_state,
        "disease": disease_result,
        "verification": verification,
        "recommendation": {
            "advisories": agent["advisories"],
            "rag": rag,
        },
        "interventions": interventions,
        "what_if": what_if,
        "qwen_live": bool(rag.get("qwen_live")),
        "models": models,
    }
    _LAST_RUN = result
    return result
