"""Load markdown / text knowledge sources from knowledge_base/."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "knowledge_base"


def load_documents():
    docs = []
    if not ROOT.exists():
        return docs
    for path in ROOT.rglob("*"):
        if path.suffix.lower() in {".md", ".txt"}:
            docs.append({
                "id": str(path.relative_to(ROOT)),
                "source": path.parent.name,
                "title": path.stem.replace("_", " "),
                "text": path.read_text(encoding="utf-8", errors="ignore"),
            })
    return docs
