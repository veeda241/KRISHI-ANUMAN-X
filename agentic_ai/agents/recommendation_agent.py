from agentic_ai.rag.retriever import retriever
from agentic_ai.rag.reranker import rerank
from agentic_ai.qwen.response_generator import generate_response_detailed


class RecommendationAgent:
    def recommend(self, query: str, farm_state: dict, prediction: dict | None = None) -> dict:
        """Retrieve/rerank KB evidence and ask Qwen to explain verified system output."""
        docs = rerank(retriever.search(query), query)
        if not docs:
            evidence_note = "insufficient_evidence"
        else:
            evidence_note = "ok"

        enriched_state = dict(farm_state or {})
        if prediction:
            enriched_state["kan_prediction"] = prediction

        gen = generate_response_detailed(query, docs, enriched_state)
        return {
            "query": query,
            "sources": [{"id": d["id"], "title": d["title"], "score": d["score"]} for d in docs],
            "evidence_status": evidence_note,
            "narrative": gen["text"],
            "qwen_live": gen.get("qwen_live", False),
            "qwen_source": gen.get("source", "offline_fallback"),
            "qwen_model": gen.get("model"),
            "qwen_error": gen.get("error"),
        }


recommendation_agent = RecommendationAgent()
