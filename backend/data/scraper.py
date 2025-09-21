import requests
from bs4 import BeautifulSoup
import json
import re
from urllib.parse import urljoin

# List of websites to scrape
WEBSITES = {
    "HelpGuide": "https://www.helpguide.org/articles/stress/stress-management.htm",
    "Mindful": "https://www.mindful.org/category/mindfulness-practice/",
    "VerywellMind": "https://www.verywellmind.com/stress-and-anxiety-4014649"
}

def clean_text(text):
    """Remove extra spaces, line breaks, references, etc."""
    text = re.sub(r'\s+', ' ', text)  # collapse spaces/newlines
    text = re.sub(r'\[.*?\]', '', text)  # remove [1], [2] citations
    return text.strip()

def scrape_page(url):
    """Fetch and clean all paragraphs from a page"""
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
    except Exception as e:
        print(f"❌ Failed to fetch {url}: {e}")
        return []

    soup = BeautifulSoup(response.text, "lxml")
    paragraphs = [clean_text(p.get_text()) for p in soup.find_all("p")]
    paragraphs = [p for p in paragraphs if len(p.split()) > 5]  # remove tiny lines
    return paragraphs

def scrape_sites():
    data = {}
    for site, url in WEBSITES.items():
        print(f"🔍 Scraping {site} ...")
        content = scrape_page(url)
        if content:
            data[site] = {
                "url": url,
                "paragraphs": content
            }
    return data

if __name__ == "__main__":
    all_data = scrape_sites()

    # Save to JSON file
    with open("mental_health_dataset.json", "w", encoding="utf-8") as f:
        json.dump(all_data, f, indent=2, ensure_ascii=False)

    print("✅ Scraping complete. Data saved to mental_health_dataset.json")
