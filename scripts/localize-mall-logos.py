import hashlib
import json
import mimetypes
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.error import URLError
from urllib.parse import quote, unquote, urlsplit, urlunsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "tenant-directory.json"
ASSET_DIR = ROOT / "assets" / "tenant-logos"
FALLBACKS = {
    "FASHION": "hcm-fashion.png",
    "ACCESSORIES": "hcm-fashion.png",
    "FOOD & BEVERAGES": "hcm-dining-experience.png",
    "ENTERTAINMENT": "hcm-entertainment.png",
    "HAPPENINGS": "hcm-event-1.png",
}


def local_asset(url):
    key = hashlib.sha1(url.encode("utf-8")).hexdigest()[:14]
    request_url = url.replace("http://", "https://", 1)
    parsed = urlsplit(request_url)
    path = quote(unquote(parsed.path), safe="/%:@")
    request_url = urlunsplit((parsed.scheme, parsed.netloc, path, parsed.query, ""))
    request = Request(request_url, headers={"User-Agent": "HCM-static-directory/1.0"})
    with urlopen(request, timeout=20) as response:
        content_type = response.headers.get_content_type()
        extension = mimetypes.guess_extension(content_type) or Path(parsed.path).suffix or ".img"
        if not content_type.startswith("image/"):
            raise ValueError(f"Expected image, got {content_type}")
        content = response.read()
    if not content:
        raise ValueError("Empty image response")
    target = ASSET_DIR / f"{key}{extension}"
    target.write_bytes(content)
    return target.relative_to(ROOT).as_posix()


def main():
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    tenants = data["tenants"]
    mall_hosted = {
        shop["logo"]
        for shop in tenants
        if shop.get("logo", "").startswith(("http://havelockcitymall.lk/", "https://havelockcitymall.lk/"))
    }

    completed = {}
    failures = set()
    with ThreadPoolExecutor(max_workers=8) as pool:
        tasks = {pool.submit(local_asset, url): url for url in mall_hosted}
        for future in as_completed(tasks):
            url = tasks[future]
            try:
                completed[url] = future.result()
            except (OSError, URLError, ValueError) as error:
                print(f"Logo fallback for {url}: {error}")
                failures.add(url)

    for shop in tenants:
        old_logo = shop.get("logo", "")
        if old_logo in completed:
            shop["logo"] = completed[old_logo]
        elif old_logo in failures:
            shop["logo"] = "assets/" + FALLBACKS.get(shop["category"], "hcm-logo.png")
        for field in ("website", "facebook", "instagram"):
            if "havelockcitymall.lk" in shop.get(field, ""):
                shop[field] = ""

    data["tenants"] = tenants
    DATA_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Localized {len(completed)} mall-hosted logos; used {len(failures)} local category fallbacks.")


if __name__ == "__main__":
    main()
