"""Neural (MiniLM) retriever over knowledge_base/ with lexical fallback."""
from __future__ import annotations

from .embeddings import cosine, embed, embed_batch, neural_status
from .knowledge_base import load_documents


class Retriever:
    def __init__(self):
        self.docs = load_documents()
        texts = [f"{d['title']}\n{d['text'][:2000]}" for d in self.docs]
        self.vectors = embed_batch(texts) if texts else []
        self.backend = neural_status()

    def reload(self):
        self.__init__()

    def search(self, query: str, k=4):
        if not self.docs:
            return []
        q = embed(query)
        scored = []
        for doc, vec in zip(self.docs, self.vectors):
            scored.append((cosine(q, vec), doc))
        scored.sort(key=lambda x: x[0], reverse=True)
        hits = []
        for s, d in scored[:k]:
            if s <= 0 and self.backend.get("backend") == "lexical_fallback":
                continue
            hits.append(
                {
                    "score": round(float(s), 4),
                    "backend": self.backend.get("backend"),
                    **d,
                }
            )
        return hits


retriever = Retriever()
