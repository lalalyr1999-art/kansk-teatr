from __future__ import annotations

import concurrent.futures
import json
import re
import unicodedata
import urllib.request
from pathlib import Path
from urllib.parse import urljoin, urlparse

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = ROOT.parents[1]
REFS = WORKSPACE / "references"
BASE = "https://xn--80aj8afc.xn--24-6kc3bbr2a.xn--p1ai/"

# Roles are migrated verbatim from the theatre's previous official website.
soup = BeautifulSoup((REFS / "old-troupe.html").read_text(encoding="utf-8"), "html.parser")
roles = {}
for block in soup.select(".img_block"):
    heading = block.select_one(".popup h2")
    image = block.select_one("img[src*='artist2016']")
    if not heading or not image:
        continue
    name = heading.get_text(" ", strip=True)
    name = re.sub(r"\s*\((?:декрет|СВО)\)\s*", "", name)
    items = []
    for p in block.select(".popup p"):
        text = re.sub(r"\s+", " ", p.get_text(" ", strip=True)).strip(" .")
        if text:
            items.append(text)
    if items:
        roles[name] = items
(ROOT / "src/data/people-roles.json").write_text(
    json.dumps(roles, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(f"roles: {len(roles)} artists")

# Download official documents so every document link stays on this website.
soup = BeautifulSoup((REFS / "old-documents.html").read_text(encoding="utf-8"), "html.parser")
root = soup.select_one(".item-page") or soup
source_entries = []
seen = set()
for a in root.find_all("a", href=True):
    url = urljoin(BASE, a["href"]).replace("http://", "https://", 1)
    parsed = urlparse(url)
    ext = Path(parsed.path).suffix.lower()
    if ext not in {".pdf", ".doc", ".docx", ".xls", ".xlsx"} or url in seen:
        continue
    seen.add(url)
    title = re.sub(r"\s+", " ", a.get_text(" ", strip=True)).strip()
    if not title:
        continue
    heading = a.find_previous("h3")
    category = heading.get_text(" ", strip=True) if heading else "Официальные документы"
    if re.fullmatch(r"20\d{2}\s*г\.?", title):
        title = f"Публичный отчёт директора за {title}"
    source_entries.append({"title": title, "category": category, "source": url})

out_dir = ROOT / "public/docs"
out_dir.mkdir(parents=True, exist_ok=True)

def filename(index: int, url: str) -> str:
    ext = Path(urlparse(url).path).suffix.lower()
    stem = Path(urlparse(url).path).stem
    ascii_stem = unicodedata.normalize("NFKD", stem).encode("ascii", "ignore").decode()
    ascii_stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", ascii_stem).strip("-")[:60] or "document"
    return f"{index:02d}-{ascii_stem}{ext}"

def download(item):
    index, entry = item
    name = filename(index, entry["source"])
    target = out_dir / name
    if not target.exists() or target.stat().st_size < 100:
        request = urllib.request.Request(entry["source"], headers={"User-Agent": "Mozilla/5.0"})
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                data = response.read()
            if len(data) < 100 or data.startswith(b"<!DOCTYPE html") or data.startswith(b"<html"):
                raise ValueError("document endpoint returned HTML")
            target.write_bytes(data)
        except Exception as error:
            print(f"SKIP {entry['title']}: {error}")
            return None
    return {
        "title": entry["title"],
        "category": entry["category"],
        "url": f"/docs/{name}",
        "format": Path(name).suffix[1:].upper(),
        "bytes": target.stat().st_size,
    }

with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    documents = [doc for doc in pool.map(download, enumerate(source_entries, 1)) if doc]
(ROOT / "src/data/documents.json").write_text(
    json.dumps(documents, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(f"documents: {len(documents)} downloaded, {sum(d['bytes'] for d in documents) // 1024 // 1024} MB")
