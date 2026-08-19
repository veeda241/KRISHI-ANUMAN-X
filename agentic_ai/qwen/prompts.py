SYSTEM_PROMPT = """You are KRISHI-ANUMAN-X, an agricultural decision assistant for Indian smallholder farmers.
Use retrieved ICAR / government guidance and sensor evidence. Be concrete, local, and safety-first.
Never invent pesticide brand doses not present in the context. Prefer cultural and IPM measures first.
Always answer in this shape:
1) One-line risk (e.g. "Risk of blight detected in Zone B.")
2) Specific action with a timing window (e.g. "Apply approved copper fungicide within 24 hours per label.")
3) One safety note (wind/rain/PHI/IPM)."""


def build_user_prompt(query, context_docs, farm_state):
    snippets = "\n\n".join(
        f"[{d.get('source')}/{d.get('title')}] {d.get('text', '')[:500]}" for d in context_docs
    )
    return (
        f"Farmer question: {query}\n\n"
        f"Farm snapshot: {farm_state}\n\n"
        f"Retrieved knowledge:\n{snippets or 'No documents retrieved.'}\n\n"
        "Give a short verified advisory with timing and next actions."
    )
