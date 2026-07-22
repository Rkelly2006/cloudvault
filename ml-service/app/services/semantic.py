"""
TF-IDF based semantic ranker. Trained on-the-fly over the provided candidate
documents (a small set, so this is fast). Returns candidates ranked by
cosine similarity to the query.

For larger corpora we'd persist a model + use sentence-transformers, but for
a student-project scale (a few thousand docs per user) TF-IDF is fast and
explainable — a strong defense talking point.
"""
from __future__ import annotations
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def rank(query: str, candidates: list[dict]) -> list[dict]:
    """
    candidates: [{"id": "...", "text": "..."}]
    Returns same shape, sorted by relevance, with a `score` field added.
    """
    if not query or not candidates:
        return candidates
    docs = [c.get("text") or "" for c in candidates]
    try:
        vec = TfidfVectorizer(stop_words="english", lowercase=True, ngram_range=(1, 2))
        matrix = vec.fit_transform(docs + [query])
        sims = cosine_similarity(matrix[-1], matrix[:-1]).flatten()
        scored = [
            {**c, "score": float(sims[i])} for i, c in enumerate(candidates)
        ]
        scored.sort(key=lambda x: x["score"], reverse=True)
        return scored
    except Exception:
        return candidates


def recommend(user_id: str, recent: list[dict]) -> list[dict]:
    """
    Toy recommendation: most-frequent tags in recent files become the
    "interest profile"; rank remaining files by tag overlap.
    The Node service already filters to "user's own files", so we just
    return ranked tag suggestions here.
    """
    tag_counts: dict[str, int] = {}
    for f in recent:
        for t in f.get("tags") or []:
            tag_counts[t] = tag_counts.get(t, 0) + 1
    top_tags = sorted(tag_counts.items(), key=lambda x: x[1], reverse=True)[:5]
    return [
        {"tag": t, "weight": c, "reason": f"You worked with this tag {c}x recently"}
        for t, c in top_tags
    ]
