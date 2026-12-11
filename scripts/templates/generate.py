#!/usr/bin/env python3
"""Generate .xlsx spreadsheet templates and public/templates/templates.json."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.templates.configs import ALL_MODULES  # noqa: E402

OUT_DIR = ROOT / "public" / "templates"
MANIFEST_PATH = OUT_DIR / "templates.json"
UPDATED_DATE = "2026-12-11"


def format_size(num_bytes: int) -> str:
    if num_bytes < 1024:
        return f"{num_bytes} B"
    kb = num_bytes / 1024
    return f"{kb:.1f} KB"


def load_existing_sheet_ids() -> dict[str, str]:
    if not MANIFEST_PATH.exists():
        return {}
    try:
        data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        return {
            item["slug"]: item["google_sheet_id"]
            for item in data
            if isinstance(item, dict) and item.get("slug") and item.get("google_sheet_id")
        }
    except Exception:
        return {}


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    existing_ids = load_existing_sheet_ids()
    manifest: list[dict] = []

    for mod in ALL_MODULES:
        meta = dict(mod.META)
        slug = meta["slug"]
        seo_title = meta["seoTitle"]
        desc = meta["description"]

        if len(seo_title) > 45:
            raise ValueError(f"[{slug}] seoTitle too long ({len(seo_title)} > 45): {seo_title}")
        if not (110 <= len(desc) <= 140):
            raise ValueError(f"[{slug}] description length must be 110..140 (got {len(desc)}): {desc}")
        if len(meta.get("faqs", [])) != 4:
            raise ValueError(f"[{slug}] must define exactly 4 FAQs")

        xlsx_path = OUT_DIR / f"{slug}.xlsx"
        mod.build(xlsx_path)
        size_bytes = xlsx_path.stat().st_size

        entry = {
            "slug": slug,
            "title": meta["title"],
            "seoTitle": seo_title,
            "description": desc,
            "category": meta["category"],
            "keywords": meta["keywords"],
            "size": format_size(size_bytes),
            "sizeBytes": size_bytes,
            "google_sheet_id": existing_ids.get(slug, meta.get("google_sheet_id", "")),
            "primarySheet": meta["primarySheet"],
            "hasDisclaimer": meta.get("hasDisclaimer", False),
            "disclaimerText": meta.get("disclaimerText", ""),
            "relatedTools": meta.get("relatedTools", []),
            "steps": meta.get("steps", []),
            "faqs": meta.get("faqs", []),
            "updated": UPDATED_DATE,
        }
        manifest.append(entry)
        print(f"Generated {xlsx_path.relative_to(ROOT)} ({entry['size']})")

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {MANIFEST_PATH.relative_to(ROOT)} with {len(manifest)} template(s).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
