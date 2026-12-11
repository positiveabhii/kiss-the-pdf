"""Monthly Budget template (Money category)."""

from __future__ import annotations

from datetime import date
from pathlib import Path
from openpyxl.chart import Reference
from openpyxl.utils import get_column_letter

from scripts.templates.common import (
    ALIGN_CENTER,
    ALIGN_LEFT,
    ALIGN_RIGHT,
    ALERT_RED_BG,
    ALERT_RED_FG,
    DATE_IN,
    FILL_STRIPE,
    FILL_WHITE,
    INR_INT,
    OK_GREEN_BG,
    OK_GREEN_FG,
    PCT_FMT,
    WARN_AMBER_BG,
    WARN_AMBER_FG,
    add_banner,
    add_dropdown,
    add_instructions_sheet,
    add_negative_red_cf,
    add_status_cf,
    configure_sheet,
    create_workbook,
    make_bar_chart,
    style_formula,
    style_input,
    style_label,
    style_section_bar,
    style_table_header,
)

META = {
    "slug": "monthly-budget",
    "title": "Monthly Budget Spreadsheet Template",
    "seoTitle": "Monthly Budget Template (Excel & Sheets)",
    "description": "Free Indian monthly budget Excel and Google Sheets template with 50/30/20 allocation, INR SUMIFS expense log, variance alerts, and chart.",
    "category": "Money",
    "keywords": [
        "monthly budget template india",
        "monthly budget excel template free",
        "50 30 20 budget google sheets",
        "household expense budget inr",
    ],
    "primarySheet": "Monthly Budget",
    "hasDisclaimer": False,
    "relatedTools": [
        {"label": "Savings Goal Calculator", "href": "/savings-goal-calculator"},
        {"label": "EMI Calculator", "href": "/emi-calculator"},
        {"label": "Expense Report Generator", "href": "/expense-report-generator"},
        {"label": "Split Bill Calculator", "href": "/split-bill-calculator"},
    ],
    "steps": [
        "Open Monthly Budget and update the month start date, monthly take-home income, other income, and opening balance in the light-yellow input cells.",
        "Adjust the 12 default categories, Needs/Wants/Savings buckets, and planned monthly amounts on the Settings tab to match your household.",
        "Overwrite or clear Row 31 (the marked sample transaction) and log each UPI, card, or cash spend with its category dropdown.",
        "Review live SUMIFS category totals, remaining budget, 50/30/20 actual ratios, and the Planned vs Actual chart.",
    ],
    "faqs": [
        {
            "question": "Does this monthly budget template work in both Microsoft Excel and Google Sheets?",
            "answer": "Yes. Every calculation uses standard SUM, SUMIFS, IFERROR, and INDEX/MATCH formulas with zero macros or Google-only functions, so you can download the .xlsx file or open it in Google Sheets.",
        },
        {
            "question": "How is Indian currency formatted in the budget sheet?",
            "answer": "All rupee cells use an Indian lakh and crore number format alongside DD/MM/YYYY transaction dates, displaying figures cleanly as ₹1,00,000 in both desktop Excel and Google Sheets.",
        },
        {
            "question": "Can I change the budget categories or 50/30/20 buckets?",
            "answer": "Yes. Edit any category name, bucket assignment (Needs, Wants, or Savings), or default planned budget on the Settings tab and every dropdown and summary formula updates automatically.",
        },
        {
            "question": "What should I do with the sample transaction row?",
            "answer": "Row 31 in the Transaction Log is clearly labeled as a sample entry so you can verify live totals on first open. Clear or overwrite cells A31 to F31 before tracking your own month.",
        },
    ],
}

CATEGORIES = [
    ("Groceries & Kirana", "Needs", 12000),
    ("Rent & Housing", "Needs", 22000),
    ("Utilities & Bills", "Needs", 4500),
    ("Transport & Fuel", "Needs", 4000),
    ("Healthcare", "Needs", 2500),
    ("Dining & Takeout", "Wants", 6000),
    ("Shopping & Personal", "Wants", 5000),
    ("Entertainment & OTT", "Wants", 2500),
    ("EMI & Debt Repayment", "Needs", 8500),
    ("SIP & Investments", "Savings", 15000),
    ("Emergency Fund", "Savings", 5000),
    ("Miscellaneous", "Wants", 3000),
]

PAYMENT_MODES = ["UPI", "Bank Transfer", "Debit Card", "Credit Card", "Cash", "Auto-Debit"]


def build(out_path: str | Path) -> Path:
    wb = create_workbook()
    ws = wb.active
    ws.title = "Monthly Budget"

    # Put Instructions first cleanly by reordering sheets after creation
    ws_inst = add_instructions_sheet(
        wb,
        META["title"],
        [
            "Enter your Budget Month, Take-Home Salary, Other Income, and Opening Balance in light-yellow input cells (B5:B9) on Monthly Budget.",
            "Customize category names, Needs/Wants/Savings buckets, and planned rupee amounts on the Settings sheet (yellow cells).",
            "Clear or overwrite the marked SAMPLE row (Row 31) in the Transaction Log and record expenses using the Category and Mode dropdowns.",
            "Do not edit light-grey cells: they contain locked SUMIFS, INDEX/MATCH, and 50/30/20 summary formulas.",
        ],
    )
    ws_set = wb.create_sheet("Settings")

    # Move Monthly Budget after Instructions: Instructions, Monthly Budget, Settings
    wb._sheets = [ws_inst, ws, ws_set]

    # --- SETTINGS SHEET ---
    add_banner(ws_set, 6, "Monthly Budget — Settings & Reference Tables", "Customize categories, 50/30/20 buckets, default plans, and payment modes.")
    style_label(ws_set.cell(row=5, column=1, value="Template Rules As Of"), bold=True)
    c_asof = ws_set.cell(row=5, column=2, value=date(2026, 12, 4))
    style_input(c_asof, DATE_IN, ALIGN_CENTER)
    style_label(ws_set.cell(row=5, column=3, value="Verify recurring SIP/EMI obligations monthly."), muted=True)

    style_section_bar(ws_set, 7, 1, 4, "Spending Categories & Monthly Plan")
    style_table_header(ws_set, 8, ["Category Name", "Bucket", "Default Plan (₹)", "Note"], start_col=1)
    for idx, (cat, bucket, amt) in enumerate(CATEGORIES):
        r = 9 + idx
        style_input(ws_set.cell(row=r, column=1, value=cat), None, ALIGN_LEFT)
        style_input(ws_set.cell(row=r, column=2, value=bucket), None, ALIGN_CENTER)
        style_input(ws_set.cell(row=r, column=3, value=amt), INR_INT, ALIGN_RIGHT)
        style_input(ws_set.cell(row=r, column=4, value="Editable category"), None, ALIGN_LEFT)
        ws_set.row_dimensions[r].height = 20

    add_dropdown(ws_set, "B9:B20", '"Needs,Wants,Savings"', prompt_title="Bucket", prompt="Pick Needs, Wants, or Savings.")

    style_section_bar(ws_set, 7, 6, 6, "Payment Modes")
    style_table_header(ws_set, 8, ["Mode"], start_col=6)
    for idx, mode in enumerate(PAYMENT_MODES):
        r = 9 + idx
        style_input(ws_set.cell(row=r, column=6, value=mode), None, ALIGN_CENTER)

    configure_sheet(
        ws_set,
        {"A": 26, "B": 16, "C": 18, "D": 28, "E": 4, "F": 18},
        landscape=True,
        fit_width=1,
        fit_height=1,
    )

    # --- WORKING SHEET: MONTHLY BUDGET ---
    add_banner(
        ws,
        8,
        "Monthly Household Budget & Expense Tracker (₹)",
        "Track income, 50/30/20 allocation, category caps, and daily UPI/card transactions.",
    )

    # Section 1: Income & Summary KPIs (Rows 5..10)
    style_section_bar(ws, 5, 1, 2, "1. Month & Income Inputs")
    style_section_bar(ws, 5, 4, 5, "2. Monthly Snapshot (Live)")
    style_section_bar(ws, 5, 7, 8, "3. 50/30/20 Bucket Check")

    inputs_left = [
        ("Budget Month", date(2026, 12, 1), DATE_IN),
        ("Monthly Salary (₹)", 85000, INR_INT),
        ("Other Income (₹)", 5000, INR_INT),
        ("Total Income (₹)", "=SUM(B7:B8)", INR_INT),
        ("Opening Balance (₹)", 25000, INR_INT),
    ]
    for offset, (lbl, val, fmt) in enumerate(inputs_left):
        r = 6 + offset
        ws.row_dimensions[r].height = 21
        style_label(ws.cell(row=r, column=1, value=lbl), bold=(lbl == "Total Income (₹)"))
        cell = ws.cell(row=r, column=2, value=val)
        if str(val).startswith("="):
            style_formula(cell, fmt, ALIGN_RIGHT, bold=True)
        else:
            style_input(cell, fmt, ALIGN_RIGHT if fmt == INR_INT else ALIGN_CENTER)

    kpis_mid = [
        ("Total Planned (₹)", "=SUM(C14:C25)", INR_INT),
        ("Total Actual Spent (₹)", "=SUM(D14:D25)", INR_INT),
        ("Remaining Plan (₹)", "=E6-E7", INR_INT),
        ("Net Monthly Savings (₹)", "=B9-E7", INR_INT),
        ("Closing Cash Balance (₹)", "=B10+E9", INR_INT),
    ]
    for offset, (lbl, formula, fmt) in enumerate(kpis_mid):
        r = 6 + offset
        style_label(ws.cell(row=r, column=4, value=lbl), bold=(offset >= 3))
        cell = ws.cell(row=r, column=5, value=formula)
        style_formula(cell, fmt, ALIGN_RIGHT, bold=(offset >= 3))

    # 50/30/20 Table on G6:H10
    style_label(ws.cell(row=6, column=7, value="Bucket (Target / Actual %)"), bold=True)
    style_label(ws.cell(row=6, column=8, value="Actual Share"), bold=True, align=ALIGN_RIGHT)
    for idx, (b_label, b_name) in enumerate([("Needs (50% target)", "Needs"), ("Wants (30% target)", "Wants"), ("Savings (20% target)", "Savings")]):
        r = 7 + idx
        style_label(ws.cell(row=r, column=7, value=b_label))
        c_val = ws.cell(row=r, column=8, value=f'=IFERROR(SUMIFS($D$14:$D$25,$B$14:$B$25,"{b_name}")/$B$9,0)')
        style_formula(c_val, PCT_FMT, ALIGN_RIGHT)
    style_label(ws.cell(row=10, column=7, value="Unspent Income %"), bold=True)
    style_formula(ws.cell(row=10, column=8, value="=IFERROR(E9/$B$9,0)"), PCT_FMT, ALIGN_RIGHT, bold=True)

    # Section 2: Category Budget vs Actual (Rows 12..26)
    style_section_bar(ws, 12, 1, 8, "Category Budget vs Actual Spending")
    style_table_header(ws, 13, ["Category", "Bucket", "Planned (₹)", "Actual (₹)", "Variance (₹)", "Used %", "Status", "Budget Note"])

    for idx in range(len(CATEGORIES)):
        r = 14 + idx
        sr = 9 + idx
        ws.row_dimensions[r].height = 20
        style_formula(ws.cell(row=r, column=1, value=f"=Settings!A{sr}"), None, ALIGN_LEFT)
        style_formula(ws.cell(row=r, column=2, value=f"=Settings!B{sr}"), None, ALIGN_CENTER)
        style_formula(ws.cell(row=r, column=3, value=f"=Settings!C{sr}"), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=4, value=f"=SUMIFS($D$30:$D$79,$B$30:$B$79,A{r})"), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=5, value=f"=C{r}-D{r}"), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=6, value=f"=IFERROR(D{r}/C{r},0)"), PCT_FMT, ALIGN_RIGHT)
        style_formula(
            ws.cell(row=r, column=7, value=f'=IF(D{r}=0,"No Spend",IF(D{r}>C{r},"Over Budget","On Track"))'),
            None,
            ALIGN_CENTER,
        )
        style_input(ws.cell(row=r, column=8, value=""), None, ALIGN_LEFT)

    # Row 26 Totals
    ws.row_dimensions[26].height = 22
    style_label(ws.cell(row=26, column=1, value="TOTAL BUDGET"), bold=True)
    style_formula(ws.cell(row=26, column=2, value="All"), None, ALIGN_CENTER, total=True)
    style_formula(ws.cell(row=26, column=3, value="=SUM(C14:C25)"), INR_INT, ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=26, column=4, value="=SUM(D14:D25)"), INR_INT, ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=26, column=5, value="=SUM(E14:E25)"), INR_INT, ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=26, column=6, value="=IFERROR(D26/C26,0)"), PCT_FMT, ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=26, column=7, value='=IF(D26>C26,"Over Budget","Within Budget")'), None, ALIGN_CENTER, total=True)
    style_formula(ws.cell(row=26, column=8, value="Auto-calculated"), None, ALIGN_LEFT, total=True)

    add_negative_red_cf(ws, "E14:E26")
    add_status_cf(ws, "G14:G26", "Over Budget", bg=ALERT_RED_BG, fg=ALERT_RED_FG)
    add_status_cf(ws, "G14:G26", "On Track", bg=OK_GREEN_BG, fg=OK_GREEN_FG)
    add_status_cf(ws, "G14:G26", "No Spend", bg=WARN_AMBER_BG, fg=WARN_AMBER_FG)

    # Section 3: Daily Transaction Log (Rows 28..79)
    style_section_bar(ws, 28, 1, 8, "Daily Transaction Log (Row 30 is a marked SAMPLE row — overwrite or clear to start)")
    style_table_header(ws, 29, ["Date", "Category", "Bucket", "Amount (₹)", "Mode", "Description / Merchant", "Merchant Type", "Entry Note"])

    # Row 30: Clearly marked SAMPLE row
    ws.row_dimensions[30].height = 28
    style_input(ws.cell(row=30, column=1, value=date(2026, 12, 1)), DATE_IN, ALIGN_CENTER)
    style_input(ws.cell(row=30, column=2, value="Groceries & Kirana"), None, ALIGN_LEFT)
    style_formula(
        ws.cell(row=30, column=3, value='=IF(B30="","",IFERROR(INDEX(Settings!$B$9:$B$20,MATCH(B30,Settings!$A$9:$A$20,0)),""))'),
        None,
        ALIGN_CENTER,
    )
    style_input(ws.cell(row=30, column=4, value=3450), INR_INT, ALIGN_RIGHT)
    style_input(ws.cell(row=30, column=5, value="UPI"), None, ALIGN_CENTER)
    style_input(ws.cell(row=30, column=6, value="SAMPLE — Weekly groceries & staples (clear row to reset)"), None, ALIGN_LEFT)
    style_input(ws.cell(row=30, column=7, value="Essential"), None, ALIGN_CENTER)
    style_label(ws.cell(row=30, column=8, value="SAMPLE ROW"), bold=True, align=ALIGN_CENTER)

    # Empty ready-to-fill rows 31..79
    for r in range(31, 80):
        ws.row_dimensions[r].height = 19
        style_input(ws.cell(row=r, column=1, value=None), DATE_IN, ALIGN_CENTER)
        style_input(ws.cell(row=r, column=2, value=None), None, ALIGN_LEFT)
        style_formula(
            ws.cell(row=r, column=3, value=f'=IF(B{r}="","",IFERROR(INDEX(Settings!$B$9:$B$20,MATCH(B{r},Settings!$A$9:$A$20,0)),""))'),
            None,
            ALIGN_CENTER,
        )
        style_input(ws.cell(row=r, column=4, value=None), INR_INT, ALIGN_RIGHT)
        style_input(ws.cell(row=r, column=5, value=None), None, ALIGN_CENTER)
        style_input(ws.cell(row=r, column=6, value=None), None, ALIGN_LEFT)
        style_input(ws.cell(row=r, column=7, value=None), None, ALIGN_CENTER)
        c_tag = ws.cell(row=r, column=8, value=f'=IF(D{r}="","","Logged")')
        style_formula(c_tag, None, ALIGN_CENTER)
        if r % 2 == 1:
            ws.cell(row=r, column=8).fill = FILL_STRIPE
        else:
            ws.cell(row=r, column=8).fill = FILL_WHITE

    add_dropdown(ws, "B30:B79", "=Settings!$A$9:$A$20", prompt_title="Category", prompt="Pick a budget category.")
    add_dropdown(ws, "E30:E79", "=Settings!$F$9:$F$14", prompt_title="Payment Mode", prompt="Pick payment method.")

    # Bar Chart placed cleanly beside the summary/category table in J5:P26 (visible on Page 1!)
    chart = make_bar_chart("Planned vs Actual Spend by Category (₹)", y_title="Amount (₹)", width=15.5, height=11.0)
    data_ref = Reference(ws, min_col=3, min_row=13, max_col=4, max_row=25)
    cats_ref = Reference(ws, min_col=1, min_row=14, max_row=25)
    chart.add_data(data_ref, titles_from_data=True)
    chart.set_categories(cats_ref)
    ws.add_chart(chart, "J5")

    configure_sheet(
        ws,
        {
            "A": 24,
            "B": 20,
            "C": 15,
            "D": 23,
            "E": 15,
            "F": 32,
            "G": 16,
            "H": 22,
            "I": 3,
            "J": 12,
            "K": 12,
            "L": 12,
            "M": 12,
            "N": 12,
            "O": 12,
            "P": 12,
        },
        landscape=True,
        fit_width=1,
        fit_height=0,
        freeze="A14",
    )

    out = Path(out_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out)
    return out
