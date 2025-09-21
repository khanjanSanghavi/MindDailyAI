import os, time, json, re
from urllib.parse import urljoin, urlparse
import requests, yaml
from bs4 import BeautifulSoup
from tqdm import tqdm
from robotexclusionrulesparser import RobotExclusionRulesParser
import trafilatura

def load_config(path="sources.yaml"):
    with open(path, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)

def allowed_by_robots(url, user_agent):
    parsed = urlparse(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    try:
        r = requests.get(robots_url, timeout=10)
        rp = RobotExclusionRulesParser()
        rp.parse(r.text)
        return rp.is_allowed(user_agent, url)
    except:
        return False

def crawl(seed_urls, allowed_domains, cfg, out_dir="data/raw_web"):
    os.makedirs(out_dir, exist_ok=True)
    seen = set()
    queue = [(u, 0) for u in seed_urls]
    session = requests.Session()
    session.headers.update({"User-Agent": cfg.get("user_agent", "TherapistScraper/0.1")})

    pbar = tqdm(total=cfg["max_pages"], desc="Crawling")
    saved = 0

    while queue and saved < cfg["max_pages"]:
        url, depth = queue.pop(0)
        if url in seen or depth > cfg["max_depth"]:
            continue
        seen.add(url)

        if not any(urlparse(url).netloc.endswith(dom) for dom in allowed_domains):
            continue
        if not allowed_by_robots(url, cfg["user_agent"]):
            continue

        try:
            resp = session.get(url, timeout=cfg["timeout"])
            if resp.status_code != 200:
                continue
            html = resp.text
            text = trafilatura.extract(html)
            if not text or len(text) < 400:
                continue

            rec = {"url": url, "depth": depth, "text": text}
            with open(os.path.join(out_dir, f"doc_{saved:05d}.json"), "w", encoding="utf-8") as f:
                json.dump(rec, f, ensure_ascii=False, indent=2)
            saved += 1
            pbar.update(1)

            if depth < cfg["max_depth"]:
                soup = BeautifulSoup(html, "lxml")
                for a in soup.find_all("a", href=True):
                    nxt = urljoin(url, a["href"])
                    if nxt.startswith("http"):
                        queue.append((nxt, depth+1))

            time.sleep(cfg["sleep_seconds"])
        except:
            continue

    pbar.close()
    print(f"Saved {saved} docs to {out_dir}")

if __name__ == "__main__":
    cfg_yaml = load_config()
    crawl(cfg_yaml["seed_urls"], cfg_yaml["allowed_domains"], cfg_yaml["crawl"])
