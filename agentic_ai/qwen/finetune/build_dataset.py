"""Build chat JSONL for KRISHI-ANUMAN-X advisory fine-tuning from knowledge_base/."""
from __future__ import annotations

import argparse
import json
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
KB = ROOT / "knowledge_base"
OUT_DEFAULT = ROOT / "data" / "training" / "qwen_advisory.jsonl"

SYSTEM = (
    "You are KRISHI-ANUMAN-X, an agricultural decision assistant for Indian smallholder farmers. "
    "Use retrieved ICAR / government guidance and sensor evidence. Be concrete, local, and safety-first. "
    "Never invent exact pesticide brand doses not present in the context. Prefer cultural and IPM measures first. "
    "Format: (1) risk in one line, (2) specific action with timing window, (3) safety note."
)

# Seed scenarios: (user_context, assistant_reply)
SEED_PAIRS = [
    (
        "Farmer question: high late blight risk on potato. Humidity 90%, nights mild.\n"
        "Farm snapshot: {{'crop': 'potato', 'zone': 'B', 'state': 'Odisha'}}\n"
        "Retrieved knowledge:\n[disease_knowledge/late blight] Phytophthora infestans. Humidity >85%. "
        "Action: remove infected plants, improve airflow, switch to drip, apply approved copper or systemic "
        "fungicide only if threshold is crossed.\n"
        "Give a short verified advisory with timing and next actions.",
        "Risk of late blight detected in Zone B. Remove infected leaves today and improve airflow; "
        "switch to drip if possible. If economic threshold is crossed, apply an approved copper or systemic "
        "fungicide within 24 hours per label. Do not spray if rain is expected within 6 hours.",
    ),
    (
        "Farmer question: rice blast lesions after monsoon humidity spike.\n"
        "Farm snapshot: {{'crop': 'rice', 'stage': 'tillering', 'humidity': 88}}\n"
        "Retrieved knowledge:\n[disease_knowledge/rice blast blight] Rice blast thrives in high humidity, "
        "night temps 20–25°C. Prefer resistant varieties and balanced nitrogen. Avoid excess urea. "
        "Apply recommended fungicide only after economic threshold.\n"
        "Give a short verified advisory with timing and next actions.",
        "Rice blast risk is high at tillering. Stop excess urea now; scout diamond-shaped lesions twice this week. "
        "Use resistant practices and IPM first; apply a recommended blast fungicide within 24–48 hours only if "
        "threshold is crossed. Avoid sprays when wind is high or rain is due within 6 hours.",
    ),
    (
        "Farmer question: bacterial leaf blight in monsoon rice.\n"
        "Farm snapshot: {{'crop': 'rice', 'season': 'kharif'}}\n"
        "Retrieved knowledge:\n[disease_knowledge/rice blast blight] Xanthomonas oryzae. Clean seed, avoid "
        "flooding after fertilizer, remove infected stubbles. IPM: resistant varieties, balanced N, sanitation.\n"
        "Give a short verified advisory with timing and next actions.",
        "Bacterial leaf blight risk: use clean seed practices and remove infected stubbles this week. "
        "Avoid flooding immediately after nitrogen. Prefer resistant varieties and balanced N; do not rush "
        "to synthetic sprays before IPM steps. Re-scout in 48 hours.",
    ),
    (
        "Farmer question: should I spray pesticide now? Wind 18 km/h, rain in 3 hours.\n"
        "Farm snapshot: {{'wind_kmh': 18, 'rain_in_h': 3}}\n"
        "Retrieved knowledge:\n[icar/crop advisory] Do not spray pesticides when wind exceeds 15 km/h or "
        "rain is expected within 6 hours.\n"
        "Give a short verified advisory with timing and next actions.",
        "Do not spray now. Wind is above 15 km/h and rain is expected within 6 hours, so chemical sprays will "
        "drift or wash off. Delay pesticide application until wind drops and a dry window of at least 6 hours "
        "is available. Use the delay to scout and confirm the pest threshold.",
    ),
    (
        "Farmer question: stem borer monitoring for rice.\n"
        "Farm snapshot: {{'crop': 'rice', 'area_ha': 2}}\n"
        "Retrieved knowledge:\n[icar/crop advisory] Use pheromone traps at 8–10 / ha for stem borer monitoring. "
        "Scout fields twice weekly during monsoon.\n"
        "Give a short verified advisory with timing and next actions.",
        "Install 8–10 pheromone traps per hectare for stem borer monitoring within 48 hours. "
        "Scout the field twice weekly during monsoon and act only after economic threshold—start with "
        "cultural controls before any insecticide.",
    ),
    (
        "Farmer question: heat wave irrigation for rice.\n"
        "Farm snapshot: {{'temp_c': 39, 'crop': 'rice'}}\n"
        "Retrieved knowledge:\n[icar/crop advisory] Prefer drip during heat waves; irrigate before 6 AM or after 6 PM. "
        "Split nitrogen for rice.\n"
        "Give a short verified advisory with timing and next actions.",
        "Heat stress risk: irrigate before 6 AM or after 6 PM today; prefer drip if available. "
        "Avoid midday irrigation and delay foliar sprays in peak heat. Keep nitrogen splits on schedule—"
        "do not dump excess urea during heat.",
    ),
    (
        "Farmer question: IPM before chemical spray for unknown leaf spots.\n"
        "Farm snapshot: {{'crop': 'mixed', 'alert': 'leaf_spot'}}\n"
        "Retrieved knowledge:\n[government_guidelines/ipm] Identify pest and economic threshold before spray. "
        "Start with cultural controls. Use biocontrol (Trichoderma, neem) before synthetics. Rotate MoA. "
        "Observe pre-harvest intervals.\n"
        "Give a short verified advisory with timing and next actions.",
        "Do not spray a synthetic pesticide yet. Identify the pest and confirm economic threshold within 24 hours. "
        "Start with sanitation and balanced nutrition; consider neem or Trichoderma where appropriate. "
        "If chemicals are later required, rotate modes of action and follow the label pre-harvest interval.",
    ),
    (
        "Farmer question: nitrogen timing for rice.\n"
        "Farm snapshot: {{'crop': 'rice', 'stage': 'tillering'}}\n"
        "Retrieved knowledge:\n[icar/crop advisory] Split nitrogen: 50% basal, 25% tillering, 25% panicle initiation.\n"
        "Give a short verified advisory with timing and next actions.",
        "Apply the tillering nitrogen split now (about 25% of total N plan), not a full dose. "
        "Keep 25% reserved for panicle initiation. Avoid excess urea that raises blast risk in humid weather.",
    ),
    (
        "Farmer question: NDVI low at rice tillering.\n"
        "Farm snapshot: {{'crop': 'rice', 'ndvi': 0.30, 'stage': 'tillering'}}\n"
        "Retrieved knowledge:\n[crop_knowledge/rice] NDVI below 0.35 at tillering usually indicates water, "
        "nutrient, or pest stress. Critical stresses include blast, blight, stem borer, zinc deficiency.\n"
        "Give a short verified advisory with timing and next actions.",
        "Crop stress likely: NDVI 0.30 at tillering is below 0.35. Within 24 hours check irrigation uniformity, "
        "zinc/nitrogen status, and scout for blast, blight, or stem borer. Fix water first if soil is dry; "
        "do not apply blanket pesticide without identifying the cause.",
    ),
    (
        "Farmer question: preventive fungicide under high humidity.\n"
        "Farm snapshot: {{'humidity': 92, 'crop': 'potato'}}\n"
        "Retrieved knowledge:\n[disease_knowledge/late blight] Favoured by humidity above 85%. Apply approved "
        "copper or systemic fungicide only if threshold is crossed.\n"
        "Give a short verified advisory with timing and next actions.",
        "High blight-conducive humidity (>85%). Increase scouting today and improve canopy airflow. "
        "Apply an approved copper or systemic fungicide within 24 hours only if disease threshold is crossed—"
        "do not invent a dose; follow the product label and skip spraying if rain is due within 6 hours.",
    ),
]


def load_kb_snippets(max_chars: int = 400) -> list[dict]:
    docs = []
    if not KB.exists():
        return docs
    for path in KB.rglob("*"):
        if path.suffix.lower() not in {".md", ".txt"}:
            continue
        if path.name.upper().startswith("README"):
            continue
        text = path.read_text(encoding="utf-8", errors="ignore").strip()
        if len(text) < 40:
            continue
        docs.append(
            {
                "source": f"{path.parent.name}/{path.stem.replace('_', ' ')}",
                "text": " ".join(text.split())[:max_chars],
            }
        )
    return docs


def synthesize_from_kb(docs: list[dict], n: int, rng: random.Random) -> list[dict]:
    """Expand dataset with KB-grounded paraphrases."""
    templates_q = [
        "Farmer question: what should I do given this guidance for my plot?\nFarm snapshot: {{'state': 'Odisha', 'need': 'actionable_advisory'}}\nRetrieved knowledge:\n[{source}] {text}\nGive a short verified advisory with timing and next actions.",
        "Farmer question: convert this ICAR/IPM note into a 24-hour farmer action.\nFarm snapshot: {{'lang': 'en', 'urgency': 'high'}}\nRetrieved knowledge:\n[{source}] {text}\nGive a short verified advisory with timing and next actions.",
    ]
    out = []
    if not docs:
        return out
    for i in range(n):
        d = rng.choice(docs)
        q = rng.choice(templates_q).format(source=d["source"], text=d["text"])
        # Grounded reply: echo constraints, force timing language without inventing doses
        reply = (
            f"Based on [{d['source']}]: act within 24–48 hours using IPM first—scout, cultural controls, "
            f"then approved inputs only if threshold is crossed. Key guidance: {d['text'][:220]} "
            f"Do not spray if wind is high or rain is expected within 6 hours; follow label rates only."
        )
        out.append(_example(q, reply))
    return out


def _example(user: str, assistant: str) -> dict:
    return {
        "messages": [
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": user},
            {"role": "assistant", "content": assistant},
        ]
    }


def bilingual_echo(examples: list[dict], rng: random.Random) -> list[dict]:
    """Add a few Hindi instruction variants (still English action body for safety)."""
    extras = []
    for ex in examples[: min(15, len(examples))]:
        if rng.random() > 0.5:
            continue
        user = ex["messages"][1]["content"]
        asst = ex["messages"][2]["content"]
        hi_user = (
            "किसान प्रश्न (Hindi UI): कृपया संक्षिप्त सलाह दें।\n" + user
        )
        hi_asst = (
            "संक्षेप (Odia/Hindi-ready advisory): " + asst + " "
            "आप चाहें तो इसे ओडिया/हिंदी में पढ़वा सकते हैं।"
        )
        extras.append(_example(hi_user, hi_asst))
    return extras


def build(n_synth: int = 180, seed: int = 42) -> list[dict]:
    rng = random.Random(seed)
    examples = [_example(u, a) for u, a in SEED_PAIRS]
    docs = load_kb_snippets()
    examples.extend(synthesize_from_kb(docs, n_synth, rng))
    examples.extend(bilingual_echo(examples, rng))
    rng.shuffle(examples)
    return examples


def main():
    parser = argparse.ArgumentParser(description="Build Qwen advisory JSONL")
    parser.add_argument("--out", type=Path, default=OUT_DEFAULT)
    parser.add_argument("--n-synth", type=int, default=180)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    rows = build(n_synth=args.n_synth, seed=args.seed)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with args.out.open("w", encoding="utf-8") as f:
        for row in rows:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")
    print(f"Wrote {len(rows)} examples -> {args.out}")


if __name__ == "__main__":
    main()
