import math
import os
import re
from collections import Counter

model = None
_use_fallback = False

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "been", "being", "by", "can",
    "for", "from", "had", "has", "have", "he", "her", "his", "how", "i", "if",
    "in", "into", "is", "it", "its", "may", "more", "most", "must", "not", "of",
    "on", "or", "our", "out", "over", "should", "such", "than", "that", "the",
    "their", "them", "then", "there", "these", "they", "this", "to", "up", "use",
    "using", "was", "we", "were", "what", "when", "where", "which", "who", "will",
    "with", "would", "you", "your", "looking", "seeking", "role", "position",
    "candidate", "team", "work", "working", "strong", "good", "ability", "build",
    "building", "years", "year", "experience", "required", "requirements", "skills"
}


def check_torch_usable() -> bool:
    if os.environ.get("DISABLE_TORCH") == "1":
        return False
    try:
        import torch
        _ = torch.zeros(1)
        return True
    except Exception:
        return False


def get_model():
    global model, _use_fallback
    if _use_fallback:
        return None
    if not check_torch_usable():
        _use_fallback = True
        return None
    if model is None:
        try:
            from sentence_transformers import SentenceTransformer
            model = SentenceTransformer("all-MiniLM-L6-v2")
        except Exception:
            _use_fallback = True
            model = None
    return model


def _tokenize(text: str):
    return [
        t for t in re.findall(r"[a-z0-9\+\#\.]+", (text or "").lower())
        if len(t) > 1 and t not in STOP_WORDS
    ]


def _fast_domain_similarity(resume_text: str, jd_text: str) -> float:
    r_tokens = _tokenize(resume_text)
    j_tokens = _tokenize(jd_text)
    if not r_tokens or not j_tokens:
        return 0.0

    # 1. Sublinear TF-IDF cosine similarity
    tf1 = Counter(r_tokens)
    tf2 = Counter(j_tokens)
    vocab = set(tf1.keys()) | set(tf2.keys())

    dot = 0.0
    norm1 = 0.0
    norm2 = 0.0
    for term in vocab:
        df = (1 if term in tf1 else 0) + (1 if term in tf2 else 0)
        idf = math.log((2 + 1) / (df + 1)) + 1.0
        w1 = (1.0 + math.log(tf1[term])) * idf if term in tf1 else 0.0
        w2 = (1.0 + math.log(tf2[term])) * idf if term in tf2 else 0.0
        dot += w1 * w2
        norm1 += w1 * w1
        norm2 += w2 * w2

    cosine = float(dot / (math.sqrt(norm1) * math.sqrt(norm2))) if (norm1 > 0 and norm2 > 0) else 0.0

    # 2. Job-Description Keyword Coverage (recall of meaningful JD terms in resume)
    r_set = set(r_tokens)
    j_set = set(j_tokens)
    jd_coverage = len(r_set & j_set) / max(len(j_set), 1)

    # 3. Bigram phrase overlap
    r_bigrams = set(zip(r_tokens, r_tokens[1:])) if len(r_tokens) > 1 else set()
    j_bigrams = set(zip(j_tokens, j_tokens[1:])) if len(j_tokens) > 1 else set()
    bigram_coverage = len(r_bigrams & j_bigrams) / max(len(j_bigrams), 1) if j_bigrams else 0.0

    # Blend & softly calibrate so genuine overlap aligns naturally onto 0.0 - 1.0
    # while unrelated resumes stay near 0.0 - 0.15
    blended = (0.45 * cosine) + (0.45 * jd_coverage) + (0.10 * bigram_coverage)
    if blended <= 0.05:
        return round(blended, 4)

    calibrated = min(math.pow(blended, 0.72) * 1.15, 0.98)
    return round(float(calibrated), 4)


def compute_similarity(text1: str, text2: str):
    if not text1 or not text2:
        return 0.0

    model_instance = get_model()
    if model_instance is not None:
        try:
            from sklearn.metrics.pairwise import cosine_similarity
            emb1 = model_instance.encode([text1])
            emb2 = model_instance.encode([text2])
            score = cosine_similarity(emb1, emb2)[0][0]
            return float(max(0.0, min(score, 1.0)))
        except Exception:
            pass

    return _fast_domain_similarity(text1, text2)
