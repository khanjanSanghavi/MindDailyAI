import os, json, random

def load_therapist_bank(path="backend/data/prompt_bank/therapist_bank.json"):
    if not os.path.exists(path):
        return []
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data.get("examples", [])

def sample_therapist_line(bank: list) -> str | None:
    if not bank:
        return None
    return random.choice(bank)
