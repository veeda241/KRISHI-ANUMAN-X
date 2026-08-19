def rerank(results, query: str):
    q = query.lower()
    def boost(item):
        text = (item.get("title", "") + " " + item.get("text", "")[:400]).lower()
        extra = 0.15 if any(w in text for w in q.split()) else 0
        return item["score"] + extra
    return sorted(results, key=boost, reverse=True)
