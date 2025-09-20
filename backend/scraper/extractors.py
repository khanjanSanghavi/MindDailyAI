import os, json, re
from pathlib import Path

def split_sentences(text):
    return re.split(r'(?<=[.!?])\s+', text)

def is_therapist_like(sentence: str) -> bool:
    """Very loose filter: capture any reflective/supportive sentence."""
    s = sentence.lower().strip()
    if len(s) < 20 or len(s) > 220:
        return False
    # throw away very generic or article-style sentences
    if s.startswith("copyright") or s.startswith("all rights reserved"):
        return False
    # accept anything with these words
    therapist_cues = ["you", "feel", "seems", "sounds", "cope", "manage", "struggle", "overwhelming", "anxious", "pressure"]
    return any(p in s for p in therapist_cues)

def build_bank(raw_web="data/raw_web", out="data/prompt_bank/therapist_bank.json"):
    samples = []
    for p in Path(raw_web).glob("*.json"):
        rec = json.load(open(p, "r", encoding="utf-8"))
        for sent in split_sentences(rec["text"]):
            if is_therapist_like(sent):
                samples.append(sent.strip())

    # deduplicate
    samples = list(dict.fromkeys(samples))

    # fallback seed if nothing found
    if not samples:
        samples = [
            "It sounds like this has been weighing heavily on you. Where do you notice it most in your day?",
            "I hear how much pressure you’ve been under. What part feels hardest to cope with?",
            "It makes sense that you’d feel overwhelmed in that situation. What helps you find even small relief?",
            "You’ve been carrying a lot on your own. What has that been like for you?",
            "It seems like this has been draining. Where do you usually feel it most strongly?"
        ]

    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump({"examples": samples[:1000]}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"✅ Built therapist prompt bank with {len(samples)} examples → {out}")

if __name__ == "__main__":
    build_bank()
