"""Neural + lexical embeddings for Agentic RAG.

Primary: sentence-transformers MiniLM (all-MiniLM-L6-v2) dense vectors.
Fallback: lexical bag-of-words if neural deps/weights are unavailable.
"""
from __future__ import annotations

import hashlib
import threading
from typing import Any

import numpy as np

_lock = threading.Lock()
_neural_model = None
_neural_status = {"backend": "uninitialized", "model": None, "error": None}


def tokenize(text: str):
    return [t.lower() for t in text.replace("/", " ").replace("-", " ").split() if len(t) > 2]


def embed_lexical(text: str) -> dict:
    counts = {}
    for token in tokenize(text):
        counts[token] = counts.get(token, 0) + 1
    return counts


def cosine_lexical(a: dict, b: dict) -> float:
    keys = set(a) | set(b)
    if not keys:
        return 0.0
    num = sum(a.get(k, 0) * b.get(k, 0) for k in keys)
    da = sum(v * v for v in a.values()) ** 0.5
    db = sum(v * v for v in b.values()) ** 0.5
    return num / ((da * db) + 1e-8)


def cosine_dense(a: np.ndarray, b: np.ndarray) -> float:
    a = np.asarray(a, dtype=np.float32).ravel()
    b = np.asarray(b, dtype=np.float32).ravel()
    denom = (np.linalg.norm(a) * np.linalg.norm(b)) + 1e-8
    return float(np.dot(a, b) / denom)


def neural_status() -> dict:
    _ensure_neural()
    return dict(_neural_status)


def _ensure_neural():
    global _neural_model
    if _neural_status["backend"] != "uninitialized":
        return
    with _lock:
        if _neural_status["backend"] != "uninitialized":
            return
        try:
            from sentence_transformers import SentenceTransformer

            name = "sentence-transformers/all-MiniLM-L6-v2"
            _neural_model = SentenceTransformer(name)
            _neural_status.update({"backend": "sentence_transformers", "model": name, "error": None})
        except Exception as exc:
            _neural_model = None
            _neural_status.update(
                {
                    "backend": "lexical_fallback",
                    "model": None,
                    "error": str(exc)[:240],
                }
            )


def embed(text: str) -> Any:
    """Return dense np.ndarray when neural is live, else lexical dict."""
    # Coerce FastAPI Form / non-str inputs so encode never sees Form objects
    if text is None:
        text = ""
    elif not isinstance(text, str):
        text = str(text)
    _ensure_neural()
    if _neural_model is not None:
        vec = _neural_model.encode(text, normalize_embeddings=True, show_progress_bar=False)
        return np.asarray(vec, dtype=np.float32)
    return embed_lexical(text)


def embed_batch(texts: list[str]) -> list[Any]:
    _ensure_neural()
    if _neural_model is not None:
        vecs = _neural_model.encode(
            [t or "" for t in texts],
            normalize_embeddings=True,
            show_progress_bar=False,
            batch_size=16,
        )
        return [np.asarray(v, dtype=np.float32) for v in vecs]
    return [embed_lexical(t or "") for t in texts]


def cosine(a: Any, b: Any) -> float:
    if isinstance(a, dict) or isinstance(b, dict):
        if not isinstance(a, dict):
            a = embed_lexical(str(a))
        if not isinstance(b, dict):
            b = embed_lexical(str(b))
        return cosine_lexical(a, b)
    return cosine_dense(a, b)


def cache_key(text: str) -> str:
    return hashlib.sha1((text or "").encode("utf-8", errors="ignore")).hexdigest()[:16]
