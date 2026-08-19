from agentic_ai.verification.conflict_detector import detect_conflicts
from agentic_ai.verification.evidence_validator import validate_evidence
from agentic_ai.verification.confidence_engine import overall_confidence


class VerificationAgent:
    def verify(self, advisories, soil=None, weather=None, prediction: dict | None = None, rag_sources=None):
        """Verify advisories and optionally gate Stage-4 KAN prediction against RAG evidence."""
        conflicts = detect_conflicts(advisories)
        flags = [validate_evidence(a, soil=soil, weather=weather) for a in advisories]
        ratio = (sum(1 for f in flags if f) / len(flags)) if flags else 0.5
        sources = rag_sources or []
        evidence_score = round(
            (sum(s.get("score", 0) for s in sources) / len(sources)) if sources else 0.0,
            3,
        )

        # Extra conflict: high fungal risk with no disease/blight evidence in sources
        pred = prediction or {}
        primary = pred.get("primary_stressor", "")
        if primary in ("fungal_pathogen", "pest_pressure") and not sources:
            conflicts.append("prediction_without_rag_evidence")

        title_blob = " ".join((s.get("title") or "") + " " + (s.get("id") or "") for s in sources).lower()
        if primary == "fungal_pathogen" and sources and not any(
            k in title_blob for k in ("blight", "blast", "disease", "fung", "ipm", "pathogen")
        ):
            conflicts.append("fungal_risk_weak_disease_evidence")

        confidence = overall_confidence(advisories, conflicts, ratio)
        if sources:
            confidence = round(min(0.98, confidence + 0.05 * min(evidence_score, 1.0)), 2)
        elif prediction:
            confidence = round(max(0.25, confidence - 0.1), 2)

        verified = not conflicts and ratio >= 0.7
        initial = {
            "risk": pred.get("risk"),
            "score": pred.get("score"),
            "primary_stressor": pred.get("primary_stressor"),
            "probabilities": pred.get("probabilities"),
            "model": pred.get("model", "Tabular KAN (Stage 4)"),
        }
        verified_prediction = dict(initial)
        if not verified:
            verified_prediction["status"] = "review_required"
            verified_prediction["note"] = "Conflicts or weak evidence — treat as provisional"
        else:
            verified_prediction["status"] = "verified"
            verified_prediction["note"] = "Consistent with advisory rules and retrieved evidence"

        return {
            "initial_prediction": initial,
            "evidence": sources,
            "evidence_score": evidence_score,
            "evidence_ok_ratio": round(ratio, 2),
            "conflict": {"has_conflict": bool(conflicts), "items": conflicts},
            "conflicts": conflicts,
            "confidence": confidence,
            "verified": verified,
            "verified_prediction": verified_prediction,
        }


verification_agent = VerificationAgent()
