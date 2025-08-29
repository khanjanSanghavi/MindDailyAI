import os, json, praw, yaml
from tqdm import tqdm

def init_reddit():
    return praw.Reddit(
        client_id=os.getenv("REDDIT_CLIENT_ID"),
        client_secret=os.getenv("REDDIT_CLIENT_SECRET"),
        user_agent=os.getenv("REDDIT_USER_AGENT", "TherapistScraper/0.1")
    )

THERAPIST_HINTS = ["therapist here", "as a therapist", "i'm a therapist", "counselor here"]

def looks_like_therapist(text: str) -> bool:
    return any(h in text.lower() for h in THERAPIST_HINTS)

def harvest(subs, limit, out_path):
    reddit = init_reddit()
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    out = open(out_path, "w", encoding="utf-8")
    for sub in subs:
        subreddit = reddit.subreddit(sub)
        for post in tqdm(subreddit.hot(limit=limit), desc=f"r/{sub}"):
            post.comments.replace_more(limit=0)
            for c in post.comments.list():
                if len(c.body) > 120 and looks_like_therapist(c.body):
                    rec = {"subreddit": sub, "comment": c.body}
                    out.write(json.dumps(rec, ensure_ascii=False) + "\n")
    out.close()
    print(f"Saved Reddit therapist-like comments to {out_path}")

if __name__ == "__main__":
    cfg = yaml.safe_load(open("sources.yaml", "r", encoding="utf-8"))
    harvest(cfg["reddit"]["subreddits"], cfg["reddit"]["limit_per_sub"], "data/raw_reddit/comments.jsonl")
