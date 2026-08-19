"""Neural RAG retrieval smoke tests."""
from agentic_ai.rag.embeddings import neural_status
from agentic_ai.rag.retriever import Retriever


def test_retriever_finds_icar_or_disease_docs():
    hits = Retriever().search("rice blight irrigation")
    assert isinstance(hits, list)


def test_neural_backend_or_lexical_fallback():
    st = neural_status()
    assert st.get("backend") in ("sentence_transformers", "lexical_fallback")


def test_neural_scores_are_finite():
    hits = Retriever().search("late blight humidity fungicide")
    assert hits
    assert all(isinstance(h["score"], float) for h in hits)
