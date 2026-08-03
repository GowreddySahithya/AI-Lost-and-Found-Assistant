import json
import math
import re
from typing import List

_sentence_transformer_model = None


def get_sentence_transformer():
    global _sentence_transformer_model
    if _sentence_transformer_model is None:
        try:
            from sentence_transformers import SentenceTransformer
            _sentence_transformer_model = SentenceTransformer('all-MiniLM-L6-v2')
        except Exception:
            _sentence_transformer_model = False
    return _sentence_transformer_model


def _tokenize(text: str) -> List[str]:
    text = text.lower()
    tokens = re.findall(r'\w+', text)
    return tokens


def get_text_embedding(text: str) -> List[float]:
    """
    Extract text embedding vector using SentenceTransformer all-MiniLM-L6-v2 if available,
    or a normalized TF-IDF term frequency vector representation as fallback.
    """
    if not text:
        return [0.0] * 64

    model = get_sentence_transformer()
    if model and model is not False:
        try:
            embedding = model.encode(text, convert_to_numpy=True).tolist()
            return embedding
        except Exception:
            pass

    # Fallback: Hash-based Bag-of-Words / Term Frequency Vector (size 128)
    tokens = _tokenize(text)
    dim = 128
    vec = [0.0] * dim
    if not tokens:
        return vec

    for t in tokens:
        h = hash(t) % dim
        vec[h] += 1.0

    # L2 normalize
    norm = math.sqrt(sum(v * v for v in vec))
    if norm > 0:
        vec = [v / norm for v in vec]

    return vec


def calculate_cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
    """Calculates cosine similarity between two float vectors."""
    if not vec1 or not vec2:
        return 0.0
    
    # Handle dimension mismatch if needed
    min_dim = min(len(vec1), len(vec2))
    dot_product = sum(vec1[i] * vec2[i] for i in range(min_dim))
    norm1 = math.sqrt(sum(vec1[i] * vec1[i] for i in range(min_dim)))
    norm2 = math.sqrt(sum(vec2[i] * vec2[i] for i in range(min_dim)))
    
    if norm1 == 0.0 or norm2 == 0.0:
        return 0.0
    
    similarity = dot_product / (norm1 * norm2)
    return max(0.0, min(1.0, float(similarity)))
