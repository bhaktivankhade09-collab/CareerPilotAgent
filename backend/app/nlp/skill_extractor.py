import json, re
from functools import lru_cache
from pathlib import Path

TAXONOMY = json.loads((Path(__file__).parents[1] / "data" / "skill_taxonomy.json").read_text(encoding="utf-8"))
_PATTERNS = [(name, re.compile(r"(?<![\w+#])" + re.escape(alias) + r"(?![\w+#])", re.I))
             for name, item in TAXONOMY.items() for alias in [name, *item["aliases"]]]

@lru_cache(maxsize=1)
def _phrase_matcher():
    try:
        import spacy
        from spacy.matcher import PhraseMatcher
        nlp = spacy.blank("en")
        matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
        for canonical, item in TAXONOMY.items():
            matcher.add(canonical, [nlp.make_doc(phrase) for phrase in [canonical, *item["aliases"]]])
        return nlp, matcher
    except ImportError:
        return None

def extract_skills(text: str) -> list[dict]:
    found = {}
    matcher = _phrase_matcher()
    if matcher:
        nlp, phrase_matcher = matcher
        doc = nlp(text)
        for match_id, start, end in phrase_matcher(doc):
            canonical = nlp.vocab.strings[match_id]
            span = doc[start:end]
            item = TAXONOMY[canonical]
            found[canonical] = {"name": canonical, "category": item["category"], "evidence": span.text, "start": span.start_char, "end": span.end_char}
    for canonical, pattern in _PATTERNS:
        match = pattern.search(text)
        if match:
            item = TAXONOMY[canonical]
            found[canonical] = {"name": canonical, "category": item["category"], "evidence": match.group(0), "start": match.start(), "end": match.end()}
    return sorted(found.values(), key=lambda item: item["start"])
