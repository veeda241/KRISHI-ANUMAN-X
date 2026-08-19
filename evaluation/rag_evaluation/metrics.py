def hit_rate(results, relevant_ids):
    ids = {r.get("id") for r in results}
    return len(ids & set(relevant_ids)) / max(len(relevant_ids), 1)
