def rank_documents(query: str, documents: list[dict], limit: int = 5) -> list[dict]:
    """Rank already-authorized documents semantically; never broadens the caller's UID scope."""
    if not query or not documents: return []
    from sentence_transformers import util
    from app.semantic.similarity import _model
    texts = [str(doc.get("text", ""))[:4000] for doc in documents]
    scores = util.cos_sim(_model().encode([query], convert_to_tensor=True), _model().encode(texts, convert_to_tensor=True))[0].cpu().tolist()
    return [{**documents[i], "similarity": float(scores[i])} for i in sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)[:limit]]
