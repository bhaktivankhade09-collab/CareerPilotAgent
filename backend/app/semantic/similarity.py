from threading import Lock
from app.core.config import get_settings

_model_instance = None
_model_lock = Lock()

def _model():
    global _model_instance
    if _model_instance is not None:
        return _model_instance
    from sentence_transformers import SentenceTransformer
    with _model_lock:
        if _model_instance is None:
            _model_instance = SentenceTransformer(get_settings().embedding_model)
    return _model_instance

def cosine_similarity(left: list[str], right: list[str]) -> list[list[float]]:
    if not left or not right: return []
    from sentence_transformers import util
    return util.cos_sim(_model().encode(left, convert_to_tensor=True), _model().encode(right, convert_to_tensor=True)).cpu().tolist()
