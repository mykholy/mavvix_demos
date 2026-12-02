"""One-shot public Brand Corner photo import. Run only with permission to reuse the photos."""
import hashlib
import io
import json
import re
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "scripts/brand-corner-media-sources.json"
OUT = ROOT / "public/assets/client-previews/brand-corner/source"
INDEX = ROOT / "src/app/[locale]/preview/brand-corner/source-media.json"
REPORT = ROOT / "docs/client-previews/brand-corner-media-report.json"
LIMIT = 12 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 24_000_000

def allowed(url):
    parsed = urlsplit(url)
    return (parsed.scheme == "https" and parsed.hostname and
            parsed.hostname.endswith(".fbcdn.net") and not parsed.username and
            not parsed.password and parsed.port in (None, 443))

class CDNRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed(newurl):
            raise ValueError("Non-CDN redirect rejected")
        return super().redirect_request(req, fp, code, msg, headers, newurl)

def fetch(item):
    group_id, position, url = item
    if not allowed(url):
        return None, "URL outside the public media CDN"
    try:
        request = Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept": "image/*"})
        with build_opener(CDNRedirect()).open(request, timeout=20) as response:
            if not response.headers.get_content_type().startswith("image/"):
                raise ValueError("Response is not an image")
            raw = response.read(LIMIT + 1)
        if len(raw) > LIMIT:
            raise ValueError("Image exceeds download limit")
        with Image.open(io.BytesIO(raw)) as decoded:
            if decoded.format not in ("JPEG", "PNG", "WEBP"):
                raise ValueError("Unsupported image format")
            decoded.load()
            image = ImageOps.exif_transpose(decoded).convert("RGB")
            if min(image.size) < 160:
                raise ValueError("Image resolution too small")
            image.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
            name = hashlib.sha256(raw).hexdigest()[:24] + ".webp"
            target = OUT / name
            if not target.exists():
                buffer = io.BytesIO()
                image.save(buffer, "WEBP", quality=86, method=4)
                target.write_bytes(buffer.getvalue())
            return {"path": "/assets/client-previews/brand-corner/source/" + name,
                    "width": image.width, "height": image.height,
                    "sha256": hashlib.sha256(target.read_bytes()).hexdigest(),
                    "bytes": target.stat().st_size}, None
    except Exception as exc:
        return None, type(exc).__name__ + (": HTTP " + str(exc.code) if hasattr(exc, "code") else "")

def main():
    data = json.loads(MANIFEST.read_text())
    assert data["version"] == 1
    groups = data["groups"]
    assert len(groups) <= 60
    OUT.mkdir(parents=True, exist_ok=True)
    current = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    previous_report = json.loads(REPORT.read_text()).get("groups", []) if REPORT.exists() else []
    report = []
    tasks = [(i, j, url) for i, g in enumerate(groups) for j, url in enumerate(g["urls"][:5])]
    with ThreadPoolExecutor(max_workers=5) as pool:
        fetched = list(pool.map(fetch, tasks))
    by_group = {}
    for (i, j, _), (result, error) in zip(tasks, fetched):
        by_group.setdefault(i, []).append((result, error))
    for i, group in enumerate(groups):
        ids = group["ids"]
        assert all(re.fullmatch(r"[a-z0-9-]{1,80}", id) for id in ids)
        results = by_group.get(i, [])
        media = list({result["path"]: result for result, _ in results if result}.values())
        errors = [error for _, error in results if error]
        if media:
            for id in ids:
                available = [m["path"] for m in media]
                previous = current.get(id, {}).get("images", [])
                order = [p for p in previous if p in available] + [p for p in available if p not in previous]
                current[id] = {"source": group["source"], "kind": group.get("kind", "post-photo"),
                               "shared": len(ids) > 1, "images": order}
        report.append({"source": group["source"], "ids": ids, "media": media,
                       "errors": errors, "requested": len(group["urls"])})
    touched_sources = {g["source"] for g in report}
    report = [g for g in previous_report if g["source"] not in touched_sources] + report
    INDEX.write_text(json.dumps(current, ensure_ascii=False, indent=2) + "\n")
    REPORT.write_text(json.dumps({"groups": report, "mappedEntries": len(current),
                                 "uniqueFiles": len({p for v in current.values() for p in v["images"]})},
                                ensure_ascii=False, indent=2) + "\n")
    print("Media results:", len(current), "catalogue entries mapped;",
          sum(len(r["media"]) for r in report), "per-post images downloaded;",
          sum(len(r["errors"]) for r in report), "download failures.")
    if not any(result for result, _ in fetched):
        raise SystemExit("No new usable photos imported; existing media remains in place.")

if __name__ == "__main__":
    main()
