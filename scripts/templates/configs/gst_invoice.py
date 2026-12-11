"""GST Invoice template (Business category)."""

from __future__ import annotations

from datetime import date
from pathlib import Path

from scripts.templates.common import (
    ALIGN_CENTER,
    ALIGN_LEFT,
    ALIGN_RIGHT,
    ALERT_RED_BG,
    ALERT_RED_FG,
    DATE_IN,
    INR_DEC,
    INR_INT,
    OK_GREEN_BG,
    OK_GREEN_FG,
    PCT_FMT,
    add_banner,
    add_dropdown,
    add_instructions_sheet,
    add_status_cf,
    configure_sheet,
    create_workbook,
    style_formula,
    style_input,
    style_label,
    style_section_bar,
    style_table_header,
)

DISCLAIMER_TEXT = (
    "Disclaimer: GST calculations are billing estimates only. Always verify applicable HSN/SAC codes, GST slabs, "
    "place-of-supply rules, and e-invoicing limits on https://taxinformation.cbic.gov.in or with a Chartered Accountant."
)

META = {
    "slug": "gst-invoice",
    "title": "GST Invoice Spreadsheet Template",
    "seoTitle": "GST Invoice Template India (Excel & Sheets)",
    "description": "Free GST tax invoice Excel and Google Sheets template with automatic CGST/SGST and IGST split, HSN column, INR format, and Settings slabs.",
    "category": "Business",
    "keywords": [
        "gst invoice format excel free download",
        "gst billing template google sheets",
        "cgst sgst igst invoice excel india",
        "tax invoice spreadsheet with hsn",
    ],
    "primarySheet": "GST Invoice",
    "hasDisclaimer": True,
    "disclaimerText": DISCLAIMER_TEXT,
    "relatedTools": [
        {"label": "GST Calculator", "href": "/gst-calculator"},
        {"label": "Online Invoice Generator", "href": "/invoice-generator"},
        {"label": "Amount in Words Converter", "href": "/amount-in-words"},
        {"label": "Quotation Generator", "href": "/quotation-generator"},
    ],
    "steps": [
        "Fill in Seller GSTIN, legal name, address, Buyer details, Invoice Number, and Invoice Date (DD/MM/YYYY) in the light-yellow inputs.",
        "Check Settings to confirm current CBIC GST slabs (0%, 5%, 12%, 18%, 28%, 40%) and state supply labels before generating your bill.",
        "Select Intra-State (CGST + SGST) or Inter-State (IGST) in the Supply Type dropdown at L9.",
        "Replace Row 16 (marked SAMPLE) with your line items, HSN/SAC codes, quantities, discounts, and GST slab dropdowns.",
    ],
    "faqs": [
        {
            "question": "How does the template switch between CGST + SGST and IGST automatically?",
            "answer": "Pick Intra-State (CGST + SGST) or Inter-State (IGST) in cell L9. Every row formula checks that dropdown and splits the GST slab from Settings evenly between CGST and SGST or assigns the full rate to IGST.",
        },
        {
            "question": "Are the GST tax rates hardcoded inside the formulas?",
            "answer": "No. All GST percentages live on the Settings sheet with a rate-check date and CBIC reference link, and line items pull rates via dropdown validation.",
        },
        {
            "question": "Can I use this GST invoice spreadsheet in Google Sheets?",
            "answer": "Yes. All line-item taxes, discounts, shipping round-offs, and totals rely only on standard IF, OR, AND, ROUND, and SUM functions supported identically by Excel and Google Sheets.",
        },
        {
            "question": "Does this replace official GST portal e-invoicing?",
            "answer": "No. Treat this sheet as an offline billing aid and verify HSN codes, composition rules, and IRN e-invoice applicability on CBIC or with your tax professional.",
        },
    ],
}

GST_SLABS = [
    (0.00, "Exempt / Nil rated supplies & essential food grains"),
    (0.05, "Essential household goods, transport, selected services"),
    (0.12, "Specific construction inputs / legacy pre-Sep 2025 slab items"),
    (0.18, "Standard GST slab for most IT, consulting & B2B services"),
    (0.28, "Specified goods / transitional rate check CBIC notification"),
    (0.40, "Sin & luxury demerit goods under CBIC Notification 9/2025"),
]

SUPPLY_TYPES = ["Intra-State (CGST + SGST)", "Inter-State (IGST)"]
UNITS = ["Nos", "Hrs", "Days", "Kg", "Box", "Set"]


def build(out_path: str | Path) -> Path:
    wb = create_workbook()
    ws = wb.active
    ws.title = "GST Invoice"

    ws_inst = add_instructions_sheet(
        wb,
        META["title"],
        [
            "Enter Seller and Buyer names, GSTINs, addresses, Invoice Number, and Dates in the light-yellow cells on GST Invoice.",
            "Confirm applicable GST slab rates (0%, 5%, 12%, 18%, 28%, 40%) on Settings with your CBIC HSN schedule before billing.",
            "Choose Intra-State (CGST + SGST) or Inter-State (IGST) in cell L9 to route tax columns automatically.",
            "Overwrite or clear Row 16 (marked SAMPLE) with your products/services, quantities, rates, discounts, and GST slab.",
        ],
        disclaimer=DISCLAIMER_TEXT,
    )
    ws_set = wb.create_sheet("Settings")
    wb._sheets = [ws_inst, ws, ws_set]

    # --- SETTINGS SHEET ---
    add_banner(ws_set, 6, "GST Invoice — Rate Slabs & Business Defaults", "Rates live here (never hardcoded in formulas). Verify before issuing invoices.")
    style_label(ws_set.cell(row=5, column=1, value="GST Slabs Checked As Of"), bold=True)
    style_input(ws_set.cell(row=5, column=2, value=date(2026, 12, 4)), DATE_IN, ALIGN_CENTER)
    style_label(ws_set.cell(row=5, column=3, value="Verify on: https://taxinformation.cbic.gov.in"), muted=True)

    style_label(ws_set.cell(row=6, column=1, value="Compliance Disclaimer"), bold=True)
    ws_set.merge_cells("B6:F6")
    d_cell = ws_set.cell(row=6, column=2, value=DISCLAIMER_TEXT)
    style_label(d_cell, muted=True)

    style_section_bar(ws_set, 8, 1, 2, "CBIC GST Slab Dropdown List")
    style_table_header(ws_set, 9, ["GST Rate", "Reference Note (Verify HSN on CBIC)"], start_col=1)
    for idx, (rate, note) in enumerate(GST_SLABS):
        r = 10 + idx
        style_input(ws_set.cell(row=r, column=1, value=rate), PCT_FMT, ALIGN_CENTER)
        style_input(ws_set.cell(row=r, column=2, value=note), None, ALIGN_LEFT)
        ws_set.row_dimensions[r].height = 20

    style_section_bar(ws_set, 8, 4, 4, "Supply Type Options")
    style_table_header(ws_set, 9, ["Supply Type"], start_col=4)
    for idx, s_type in enumerate(SUPPLY_TYPES):
        style_input(ws_set.cell(row=10 + idx, column=4, value=s_type), None, ALIGN_CENTER)

    style_section_bar(ws_set, 8, 6, 6, "Quantity Units")
    style_table_header(ws_set, 9, ["Unit"], start_col=6)
    for idx, unit in enumerate(UNITS):
        style_input(ws_set.cell(row=10 + idx, column=6, value=unit), None, ALIGN_CENTER)

    configure_sheet(
        ws_set,
        {"A": 18, "B": 52, "C": 4, "D": 26, "E": 4, "F": 14},
        landscape=True,
        fit_width=1,
        fit_height=1,
    )

    # --- WORKING SHEET: GST INVOICE ---
    add_banner(ws, 13, "TAX INVOICE (GST — INDIA)", "Editable seller/buyer/line-item inputs in yellow; locked auto-tax formulas in grey.")

    style_section_bar(ws, 5, 1, 6, "Seller / Supplier Details")
    style_section_bar(ws, 5, 8, 13, "Buyer & Invoice Metadata")

    seller_fields = [
        ("Business Name", "Acme Digital Solutions LLP"),
        ("Seller GSTIN", "27AABCA1234D1Z5"),
        ("Address & State", "402 Maker Chamber V, Nariman Point, Mumbai, MH 400021"),
        ("State Code / Email", "27 (Maharashtra) | billing@example.in"),
    ]
    for idx, (lbl, val) in enumerate(seller_fields):
        r = 6 + idx
        ws.row_dimensions[r].height = 20
        ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=2)
        style_label(ws.cell(row=r, column=1, value=lbl), bold=True)
        ws.merge_cells(start_row=r, start_column=3, end_row=r, end_column=6)
        style_input(ws.cell(row=r, column=3, value=val), None, ALIGN_LEFT)

    buyer_fields = [
        ("Billed To (Client)", "Sample Retail Pvt Ltd", "Invoice No.", "INV-2026-0042", None),
        ("Buyer GSTIN", "29AADCS9876E1Z2", "Invoice Date", date(2026, 12, 11), DATE_IN),
        ("Place of Supply", "Karnataka (Code 29)", "Due Date", date(2026, 12, 26), DATE_IN),
        ("Tax Basis", "Payable on Reverse Charge: No", "Supply Type", "Inter-State (IGST)", None),
    ]
    for idx, (lbl_l, val_l, lbl_r, val_r, fmt_r) in enumerate(buyer_fields):
        r = 6 + idx
        style_label(ws.cell(row=r, column=8, value=lbl_l), bold=True)
        ws.merge_cells(start_row=r, start_column=9, end_row=r, end_column=10)
        style_input(ws.cell(row=r, column=9, value=val_l), None, ALIGN_LEFT)
        style_label(ws.cell(row=r, column=11, value=lbl_r), bold=True)
        ws.merge_cells(start_row=r, start_column=12, end_row=r, end_column=13)
        style_input(ws.cell(row=r, column=12, value=val_r), fmt_r, ALIGN_CENTER if fmt_r else ALIGN_LEFT)

    add_dropdown(ws, "L9:M9", "=Settings!$D$10:$D$11", prompt_title="Supply Type", prompt="Intra-State splits CGST+SGST; Inter-State applies IGST.")

    # Quick KPI Banner Row 11..12
    style_section_bar(ws, 11, 1, 13, "Invoice Totals Overview (Live)")
    ws.row_dimensions[12].height = 24
    ws.merge_cells("A12:B12")
    style_label(ws.cell(row=12, column=1, value="Taxable Subtotal (₹)"), bold=True)
    ws.merge_cells("C12:D12")
    style_formula(ws.cell(row=12, column=3, value="=H27"), INR_DEC, ALIGN_RIGHT, bold=True)
    style_label(ws.cell(row=12, column=5, value="CGST"), bold=True, align=ALIGN_CENTER)
    style_formula(ws.cell(row=12, column=6, value="=J27"), INR_DEC, ALIGN_RIGHT, bold=True)
    style_label(ws.cell(row=12, column=7, value="SGST"), bold=True, align=ALIGN_CENTER)
    style_formula(ws.cell(row=12, column=8, value="=K27"), INR_DEC, ALIGN_RIGHT, bold=True)
    style_label(ws.cell(row=12, column=9, value="IGST"), bold=True, align=ALIGN_CENTER)
    style_formula(ws.cell(row=12, column=10, value="=L27"), INR_DEC, ALIGN_RIGHT, bold=True)
    style_label(ws.cell(row=12, column=11, value="Invoice Total"), bold=True, align=ALIGN_CENTER)
    ws.merge_cells("L12:M12")
    style_formula(ws.cell(row=12, column=12, value="=M30"), INR_DEC, ALIGN_RIGHT, bold=True)

    # Line Items Table: Header Row 14, Data Rows 15..26 (Row 15 = SAMPLE ROW)
    style_section_bar(ws, 14, 1, 13, "Line Items & GST Breakdown (Row 15 is a marked SAMPLE row — overwrite or clear to start)")
    style_table_header(
        ws,
        15,
        ["#", "Description / Item", "HSN/SAC", "Qty", "Unit", "Rate (₹)", "Disc %", "Taxable (₹)", "GST %", "CGST (₹)", "SGST (₹)", "IGST (₹)", "Total (₹)"],
    )

    for idx in range(11):
        r = 16 + idx
        is_sample = idx == 0
        ws.row_dimensions[r].height = 21
        style_formula(ws.cell(row=r, column=1, value=idx + 1), "0", ALIGN_CENTER)
        style_input(
            ws.cell(row=r, column=2, value="SAMPLE — Monthly SaaS Retainer (replace or clear)" if is_sample else None),
            None,
            ALIGN_LEFT,
        )
        style_input(ws.cell(row=r, column=3, value="998314" if is_sample else None), "@", ALIGN_CENTER)
        style_input(ws.cell(row=r, column=4, value=2 if is_sample else None), "#,##0.##", ALIGN_RIGHT)
        style_input(ws.cell(row=r, column=5, value="Hrs" if is_sample else None), None, ALIGN_CENTER)
        style_input(ws.cell(row=r, column=6, value=12500 if is_sample else None), INR_DEC, ALIGN_RIGHT)
        style_input(ws.cell(row=r, column=7, value=0.05 if is_sample else None), PCT_FMT, ALIGN_RIGHT)

        # Taxable Value
        style_formula(
            ws.cell(row=r, column=8, value=f'=IF(OR(D{r}="",F{r}=""),0,ROUND(D{r}*F{r}*(1-IF(G{r}="",0,G{r})),2))'),
            INR_DEC,
            ALIGN_RIGHT,
        )
        # GST Rate dropdown
        style_input(ws.cell(row=r, column=9, value=0.18 if is_sample else None), PCT_FMT, ALIGN_CENTER)
        # CGST / SGST / IGST referencing Settings supply strings & GST dropdown
        style_formula(
            ws.cell(row=r, column=10, value=f'=IF(OR(H{r}=0,I{r}=""),0,IF($L$9=Settings!$D$10,ROUND(H{r}*I{r}/2,2),0))'),
            INR_DEC,
            ALIGN_RIGHT,
        )
        style_formula(
            ws.cell(row=r, column=11, value=f'=IF(OR(H{r}=0,I{r}=""),0,IF($L$9=Settings!$D$10,ROUND(H{r}*I{r}/2,2),0))'),
            INR_DEC,
            ALIGN_RIGHT,
        )
        style_formula(
            ws.cell(row=r, column=12, value=f'=IF(OR(H{r}=0,I{r}=""),0,IF($L$9=Settings!$D$11,ROUND(H{r}*I{r},2),0))'),
            INR_DEC,
            ALIGN_RIGHT,
        )
        style_formula(ws.cell(row=r, column=13, value=f"=H{r}+J{r}+K{r}+L{r}"), INR_DEC, ALIGN_RIGHT, bold=True)

    add_dropdown(ws, "E16:E26", "=Settings!$F$10:$F$15", prompt_title="Unit", prompt="Select unit of measure.")
    add_dropdown(ws, "I16:I26", "=Settings!$A$10:$A$15", prompt_title="GST Slab", prompt="Pick GST slab rate from Settings.")

    # Row 27 Totals Row
    ws.row_dimensions[27].height = 23
    ws.merge_cells("A27:G27")
    style_label(ws.cell(row=27, column=1, value="SUBTOTAL (ALL LINE ITEMS)"), bold=True, align=ALIGN_RIGHT)
    style_formula(ws.cell(row=27, column=8, value="=SUM(H16:H26)"), INR_DEC, ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=27, column=9, value="—"), None, ALIGN_CENTER, total=True)
    style_formula(ws.cell(row=27, column=10, value="=SUM(J16:J26)"), INR_DEC, ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=27, column=11, value="=SUM(K16:K26)"), INR_DEC, ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=27, column=12, value="=SUM(L16:L26)"), INR_DEC, ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=27, column=13, value="=SUM(M16:M26)"), INR_DEC, ALIGN_RIGHT, total=True)

    # Extra Charges / Grand Total (Rows 28..30)
    ws.merge_cells("A28:J28")
    style_label(ws.cell(row=28, column=1, value="Bank / UPI Payment Instructions: A/C No. XXXX-1234 | IFSC: HDFC0000123 | UPI: billing@example"), muted=True)
    ws.merge_cells("K28:L28")
    style_label(ws.cell(row=28, column=11, value="Shipping / Other (₹)"), bold=True, align=ALIGN_RIGHT)
    style_input(ws.cell(row=28, column=13, value=0), INR_DEC, ALIGN_RIGHT)

    ws.merge_cells("A29:J29")
    style_label(ws.cell(row=29, column=1, value="Rates referenced from Settings tab as of 04/12/2026."), muted=True)
    ws.merge_cells("K29:L29")
    style_label(ws.cell(row=29, column=11, value="Round Off (₹)"), bold=True, align=ALIGN_RIGHT)
    style_formula(ws.cell(row=29, column=13, value="=ROUND(M27+M28,0)-(M27+M28)"), INR_DEC, ALIGN_RIGHT)

    ws.merge_cells("A30:J30")
    disc_cell = ws.cell(row=30, column=1, value=DISCLAIMER_TEXT)
    style_label(disc_cell, muted=True)
    ws.merge_cells("K30:L30")
    style_label(ws.cell(row=30, column=11, value="GRAND TOTAL (₹)"), bold=True, align=ALIGN_RIGHT)
    style_formula(ws.cell(row=30, column=13, value="=M27+M28+M29"), INR_DEC, ALIGN_RIGHT, total=True)
    ws.row_dimensions[28].height = 20
    ws.row_dimensions[29].height = 20
    ws.row_dimensions[30].height = 28

    # Conditional highlight on supply type
    add_status_cf(ws, "L9:M9", "Intra-State (CGST + SGST)", bg=OK_GREEN_BG, fg=OK_GREEN_FG)
    add_status_cf(ws, "L9:M9", "Inter-State (IGST)", bg=ALERT_RED_BG, fg=ALERT_RED_FG)

    configure_sheet(
        ws,
        {
            "A": 5,
            "B": 32,
            "C": 11,
            "D": 8,
            "E": 8,
            "F": 14,
            "G": 9,
            "H": 15,
            "I": 9,
            "J": 13,
            "K": 13,
            "L": 15,
            "M": 16,
        },
        landscape=True,
        fit_width=1,
        fit_height=1,
        freeze="A16",
    )

    out = Path(out_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out)
    return out
