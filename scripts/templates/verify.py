#!/usr/bin/env python3
"""Recalculate every template with LibreOffice headless, audit formula errors, render PNG previews, and write test-report.md."""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

import pymupdf
from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "public" / "templates"
MANIFEST_PATH = OUT_DIR / "templates.json"
REPORT_PATH = ROOT / "scripts" / "templates" / "test-report.md"

FORMULA_ERRORS = ("#REF!", "#NAME?", "#DIV/0!", "#VALUE!", "#NUM!", "#NULL!", "Err:")
HASH_OVERFLOW_RE = re.compile(r"(^|\s)#{3,}(\s|$)")


def find_soffice() -> str:
    for candidate in (
        shutil.which("soffice"),
        "/opt/homebrew/bin/soffice",
        "/Applications/LibreOffice.app/Contents/MacOS/soffice",
    ):
        if candidate and Path(candidate).exists():
            return candidate
    raise FileNotFoundError("LibreOffice 'soffice' binary not found.")


def run_soffice(soffice: str, args: list[str], tmp_profile: Path) -> None:
    cmd = [
        soffice,
        f"-env:UserInstallation=file://{tmp_profile}",
        "--headless",
        "--norestore",
        *args,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
    if res.returncode != 0:
        raise RuntimeError(f"LibreOffice failed ({res.returncode}): {res.stderr or res.stdout}")


def inspect_xlsx_values(recalc_xlsx: Path) -> tuple[list[str], int, list[str]]:
    wb = load_workbook(recalc_xlsx, data_only=True)
    sheet_names = list(wb.sheetnames)
    formula_cells = 0
    errors: list[str] = []

    wb_f = load_workbook(recalc_xlsx, data_only=False)
    for sname in sheet_names:
        ws_v = wb[sname]
        ws_f = wb_f[sname]
        for row_v, row_f in zip(ws_v.iter_rows(values_only=False), ws_f.iter_rows(values_only=False)):
            for cv, cf in zip(row_v, row_f):
                if isinstance(cf.value, str) and cf.value.startswith("="):
                    formula_cells += 1
                val = cv.value
                if isinstance(val, str):
                    for err in FORMULA_ERRORS:
                        if err in val:
                            errors.append(f"{sname}!{cv.coordinate}: {val}")
    return sheet_names, formula_cells, errors


def verify_and_render(soffice: str, entry: dict) -> dict:
    slug = entry["slug"]
    primary_sheet = entry.get("primarySheet", "")
    xlsx_path = OUT_DIR / f"{slug}.xlsx"
    png_path = OUT_DIR / f"{slug}.png"

    with tempfile.TemporaryDirectory(prefix=f"lo-{slug}-") as tmp:
        tmp_dir = Path(tmp)
        profile_dir = tmp_dir / "lo-profile"
        recalc_dir = tmp_dir / "recalc"
        pdf_dir = tmp_dir / "pdf"
        recalc_dir.mkdir()
        pdf_dir.mkdir()

        # 1. Recalculate via LibreOffice headless -> .xlsx
        run_soffice(soffice, ["--convert-to", "xlsx", "--outdir", str(recalc_dir), str(xlsx_path)], profile_dir)
        recalc_xlsx = recalc_dir / xlsx_path.name
        sheet_names, formula_count, cell_errors = inspect_xlsx_values(recalc_xlsx)

        # 2. Export recalculated workbook to PDF -> inspect rendered text & extract primary sheet PNG
        run_soffice(soffice, ["--convert-to", "pdf", "--outdir", str(pdf_dir), str(recalc_xlsx)], profile_dir)
        pdf_path = pdf_dir / f"{slug}.pdf"

        doc = pymupdf.open(pdf_path)
        pdf_errors: list[str] = []
        overflow_warnings: list[str] = []
        target_page_idx = 0

        # Instructions tab is always index 0, primary working sheet starts at page 2 (index 1) unless matched earlier
        for idx, page in enumerate(doc):
            txt = page.get_text("text")
            for err in FORMULA_ERRORS:
                if err in txt:
                    pdf_errors.append(f"PDF page {idx + 1} contains {err}")
            if HASH_OVERFLOW_RE.search(txt):
                overflow_warnings.append(f"PDF page {idx + 1} has '###' column truncation")
            if idx >= 1 and target_page_idx == 0 and primary_sheet:
                # First page after Instructions sheet
                target_page_idx = idx

        # Render working sheet preview PNG at crisp width (~1600px)
        page = doc[target_page_idx]
        pix = page.get_pixmap(dpi=160, alpha=False)
        pix.save(str(png_path))
        doc.close()

    all_errors = cell_errors + pdf_errors + overflow_warnings
    status = "PASS" if not all_errors else "FAIL"
    return {
        "slug": slug,
        "title": entry["title"],
        "category": entry["category"],
        "status": status,
        "sheets": sheet_names,
        "formulaCount": formula_count,
        "previewPage": target_page_idx + 1,
        "previewPng": f"/templates/{slug}.png",
        "errors": all_errors,
        "size": entry["size"],
    }


def write_report(results: list[dict], soffice_version: str) -> None:
    passed = sum(1 for r in results if r["status"] == "PASS")
    failed = len(results) - passed
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    lines = [
        "# Spreadsheet Templates — LibreOffice Verification Report",
        "",
        f"- **Generated:** {now}",
        f"- **Engine:** {soffice_version}",
        f"- **Total Verified:** {len(results)} | **Passed:** {passed} | **Failed:** {failed}",
        "",
        "| Slug | Category | Sheets | Live Formulas | Preview Page | Size | Status | Errors |",
        "| --- | --- | --- | ---: | ---: | ---: | :---: | --- |",
    ]

    for r in results:
        err_text = "; ".join(r["errors"]) if r["errors"] else "None"
        sheets_str = ", ".join(r["sheets"])
        lines.append(
            f"| `{r['slug']}` | {r['category']} | {sheets_str} | {r['formulaCount']} | Page {r['previewPage']} | {r['size']} | **{r['status']}** | {err_text} |"
        )

    lines.append("")
    REPORT_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> int:
    if not MANIFEST_PATH.exists():
        print("Manifest missing. Run generate.py first.", file=sys.stderr)
        return 1

    soffice = find_soffice()
    ver_proc = subprocess.run([soffice, "--headless", "--version"], capture_output=True, text=True)
    soffice_ver = (ver_proc.stdout or ver_proc.stderr).strip() or "LibreOffice headless"

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    results = []
    any_failed = False

    for entry in manifest:
        res = verify_and_render(soffice, entry)
        results.append(res)
        if res["status"] != "PASS":
            any_failed = True
        print(f"[{res['status']}] {res['slug']} — {res['formulaCount']} formulas, preview page {res['previewPage']}, errors={len(res['errors'])}")
        for err in res["errors"]:
            print(f"    ! {err}")

    write_report(results, soffice_ver)
    print(f"Wrote test report: {REPORT_PATH.relative_to(ROOT)}")
    return 1 if any_failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
