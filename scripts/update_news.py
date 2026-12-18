"""Refresh news.json for the GearStories India site.

Reads the public RSS feeds of leading Indian auto publishers, keeps car stories
from the last 48 hours, and writes up to 15 of them to news.json.
Uses only the Python standard library, so it runs on GitHub Actions as is.
If too few stories are found, the old news.json is left unchanged.
"""
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html import unescape
from pathlib import Path

# Each publisher lists one or more feed addresses; the first one that works is used,
# so a moved feed (Autocar India's old /rss/news now answers 410 Gone) doesn't drop the publisher.
FEEDS = [
    ("Autocar India", ["https://www.autocarindia.com/rss/all", "https://www.autocarindia.com/rss/car-news"]),
    ("Rushlane", ["https://www.rushlane.com/feed"]),
    ("CarTOQ", ["https://www.cartoq.com/feed/"]),
    ("MotorBeam", ["https://www.motorbeam.com/category/cars/feed/", "https://www.motorbeam.com/feed/"]),
    ("Team-BHP", ["https://www.team-bhp.com/rss-feed"]),
    ("Evo India", ["https://www.evoindia.com/feed"]),
]
MAX_ITEMS = 15  # 3 full rows of 5 on wide screens
MIN_ITEMS = 6
MAX_AGE = timedelta(hours=48)
IST = timezone(timedelta(hours=5, minutes=30))
OUT = Path(__file__).resolve().parent.parent / "news.json"

# Skip two-wheeler stories: the site is about cars.
BIKE = re.compile(
    r"\b(motorcycles?|motorbikes?|bikes?|scooters?|two[- ]wheelers?|2w|royal enfield|bajaj|tvs|"
    r"hero motocorp|ktm|yamaha|ather|ola electric|triumph|harley|himalayan|chetak|activa|helmets?|\d{2,4}\s?cc|"
    r"norton|kawasaki|ducati|aprilia|husqvarna|vespa|benelli|jawa|yezdi|honda shine|moto ?gp)\b",
    re.I,
)
# Skip story types by their address: bike sections, motorsport and photo galleries.
SKIP_URL = re.compile(r"/(bike|bikes|two-wheeler|motorcycle|motor-sports?|motorsport|auto-images|gallery)[-/]", re.I)
TAGS = [
    ("Price change", r"price hike|prices? (hike|cut|increase|drop)|hike prices|costlier|cheaper"),
    ("Launch", r"\blaunch(ed|es)?\b|unveil"),
    ("Spy shots", r"\bspied|spy shots?|spotted|testing\b"),
    ("Safety", r"ncap|safety rating|crash test|airbags?"),
    ("Sales", r"\bsales\b|bestselling|best-selling|units sold"),
    ("EV", r"\bev\b|electric|battery|charging"),
    ("Review", r"review|first drive|road test"),
    ("Comparison", r"\bvs\b|versus|compared"),
    ("Upcoming", r"upcoming|coming soon|to debut|bookings open"),
    ("Industry", r"court|government|policy|plant|investment|tariff|duty"),
]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "GearStories-news-bot/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def parse_date(text):
    text = (text or "").strip()
    if not text:
        return None
    try:
        d = parsedate_to_datetime(text)
    except (TypeError, ValueError):
        try:
            d = datetime.fromisoformat(text.replace("Z", "+00:00"))
        except ValueError:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d


def clean(html_text, title):
    text = unescape(re.sub(r"<[^>]+>", " ", html_text or ""))
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"The post .* appeared first on .*$", "", text).strip()
    if not text or text.lower().startswith(title.lower()[:40]):
        return ""
    if len(text) > 160:
        text = text[:160].rsplit(" ", 1)[0].rstrip(",;:-") + "…"
    return text


def tag_for(title):
    for name, pat in TAGS:
        if re.search(pat, title, re.I):
            return name
    return "News"


def read_feed(publisher, url, now):
    items = []
    root = ET.fromstring(fetch(url))
    for it in root.iter("item"):
        title = unescape((it.findtext("title") or "").strip())
        link = (it.findtext("link") or "").strip()
        when = parse_date(it.findtext("pubDate"))
        if not title or not link.startswith("https://") or not when:
            continue
        if now - when > MAX_AGE or BIKE.search(title) or SKIP_URL.search(link):
            continue
        items.append({
            "tag": tag_for(title),
            "title": title,
            "summary": clean(it.findtext("description"), title),
            "publisher": publisher,
            "date": when.astimezone(IST).strftime("%-d %b %Y"),
            "url": link,
            "_when": when,
        })
    items.sort(key=lambda i: i["_when"], reverse=True)
    return items


def main():
    now = datetime.now(timezone.utc)
    per_feed = []
    for publisher, urls in FEEDS:
        for url in urls:
            try:
                per_feed.append(read_feed(publisher, url, now))
                print(f"{publisher}: {len(per_feed[-1])} car stories ({url})")
                break
            except Exception as e:  # one broken feed should not stop the others
                print(f"{publisher}: skipped {url} ({e})", file=sys.stderr)
    # Take stories in turn from each publisher so no single site fills the page.
    picked, seen = [], set()
    while len(picked) < MAX_ITEMS and any(per_feed):
        for lst in per_feed:
            if lst and len(picked) < MAX_ITEMS:
                item = lst.pop(0)
                key = re.sub(r"\W+", "", item["title"].lower())[:50]
                if key not in seen:
                    seen.add(key)
                    picked.append(item)
    if len(picked) < MIN_ITEMS:
        print(f"Only {len(picked)} stories found; keeping the existing news.json")
        return
    picked.sort(key=lambda i: i["_when"], reverse=True)
    for i in picked:
        del i["_when"]
    data = {"updated": now.astimezone(IST).strftime("%-d %b %Y"), "items": picked}
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(picked)} stories to {OUT.name}")


if __name__ == "__main__":
    main()
