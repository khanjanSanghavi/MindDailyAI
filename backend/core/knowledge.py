import json
import random
import os

DATASET_FILE = os.path.join(os.path.dirname(__file__), "../data/mental_health_dataset.json")

def load_paragraphs():
    if not os.path.exists(DATASET_FILE):
        return []
    with open(DATASET_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)

    all_paras = []
    for site, content in data.items():
        all_paras.extend(content.get("paragraphs", []))
    return all_paras

def get_random_snippet(query: str = None):
    """Return a random helpful snippet (later you can use semantic search here)."""
    paras = load_paragraphs()
    if not paras:
        return None

    if query:
        query = query.lower()
        filtered = [p for p in paras if query in p.lower()]
        if filtered:
            return random.choice(filtered)
    return random.choice(paras)
