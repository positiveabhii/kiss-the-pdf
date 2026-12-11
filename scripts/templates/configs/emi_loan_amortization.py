"""EMI & Loan Amortization Schedule template (Money category)."""

from __future__ import annotations

from datetime import date
from pathlib import Path
from openpyxl.chart import Reference

from scripts.templates.common import (
    ALIGN_CENTER,
    ALIGN_LEFT,
    ALIGN_RIGHT,
    DATE_IN,
    INR_INT,
    INT_FMT,
    PCT_FMT,
    add_banner,
    add_dropdown,
    add_instructions_sheet,
    add_negative_red_cf,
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
    "slug": "emi-loan-amortization",
    "title": "EMI & Loan Amortization Spreadsheet Template",
    "seoTitle": "EMI Amortization Template (Excel & Sheets)",
    "description": "Free Indian home and car EMI loan amortization Excel and Google Sheets schedule with INR format, prepayment savings, and yearly chart.",
    "category": "Money",
    "keywords": [
        "emi calculator excel sheet with prepayment",
        "loan amortization schedule india inr",
        "home loan emi tracker google sheets",
        "reducing balance emi spreadsheet",
    ],
    "primarySheet": "EMI Schedule",
    "hasDisclaimer": False,
    "relatedTools": [
        {"label": "Online EMI Calculator", "href": "/emi-calculator"},
        {"label": "Loan Calculator", "href": "/loan-calculator"},
        {"label": "Mortgage Calculator", "href": "/mortgage-calculator"},
        {"label": "Compound Interest Calculator", "href": "/compound-interest-calculator"},
    ],
    "steps": [
        "Select your Loan Type and enter Loan Principal (₹), Annual Interest Rate, Tenure in Months (up to 360), Start Date, and Extra Monthly Prepayment.",
        "Review Standard EMI vs Actual Months Paid, Interest Saved, and Tenure Reduction in the live KPI dashboard.",
        "Optionally type one-time lump-sum prepayments into Column H (Row 16 has a marked ₹10,000 sample lump sum — clear it to model zero lump sums).",
        "Check the Year-by-Year Interest vs Principal chart and table on the right to plan refinancing or foreclosure.",
    ],
    "faqs": [
        {
            "question": "How does this EMI template model prepayments without circular references?",
            "answer": "Each monthly row computes interest on the prior month's closing balance, adds both your regular monthly extra prepayment and any row-level lump sum in Column H, and caps principal payoff at the remaining balance.",
        },
        {
            "question": "How many loan months can the amortization schedule handle?",
            "answer": "The table supports up to 360 monthly installments (30 years) out of the box, which covers standard home, car, education, and personal loans across India.",
        },
        {
            "question": "Are PMT and EDATE supported in both Excel and Google Sheets?",
            "answer": "Yes. PMT, EDATE, COUNTIFS, SUMIFS, MAX, MIN, and ROUND behave identically in Microsoft Excel, LibreOffice Calc, and Google Sheets.",
        },
        {
            "question": "How do I remove the sample one-time prepayment?",
            "answer": "Simply select cell H16 (the yellow Extra Lump Sum input in Month 1) and press Delete or enter 0. All 360 rows and KPIs update immediately.",
        },
    ],
}

LOAN_TYPES = ["Home Loan", "Car Loan", "Personal Loan", "Education Loan", "Business Loan"]


def build(out_path: str | Path) -> Path:
    wb = create_workbook()
    ws = wb.active
    ws.title = "EMI Schedule"

    ws_inst = add_instructions_sheet(
        wb,
        META["title"],
        [
            "Enter Loan Principal (₹), Annual Interest Rate, Tenure (Months up to 360), Start Date, and Monthly Prepayment in light-yellow inputs (B7:B11).",
            "Row 16 includes a sample ₹10,000 one-time prepayment in H16 — set H16 to 0 or delete it if you want a pure base schedule.",
            "All 360 monthly rows, Year-by-Year totals, and Interest/Months Saved KPIs use locked standard Excel and Google Sheets formulas.",
            "Compare processing fees, reset clauses, and prepayment terms with your bank statement before acting.",
        ],
    )
    ws_set = wb.create_sheet("Settings")
    wb._sheets = [ws_inst, ws, ws_set]

    # --- SETTINGS SHEET ---
    add_banner(ws_set, 5, "EMI & Loan Amortization — Assumptions & Dropdowns", "Reference assumptions, loan types, and compounding method.")
    style_label(ws_set.cell(row=5, column=1, value="Assumptions Checked As Of"), bold=True)
    style_input(ws_set.cell(row=5, column=2, value=date(2026, 12, 4)), DATE_IN, ALIGN_CENTER)
    style_label(ws_set.cell(row=5, column=3, value="Compounding: Monthly reducing balance (12 periods/year)."), muted=True)

    style_section_bar(ws_set, 7, 1, 2, "Loan Category List")
    style_table_header(ws_set, 8, ["Loan Type", "Notes"], start_col=1)
    for idx, lt in enumerate(LOAN_TYPES):
        r = 9 + idx
        style_input(ws_set.cell(row=r, column=1, value=lt), None, ALIGN_LEFT)
        style_input(ws_set.cell(row=r, column=2, value="Standard reducing-balance EMI"), None, ALIGN_LEFT)

    configure_sheet(ws_set, {"A": 24, "B": 36, "C": 44, "D": 14, "E": 14}, landscape=True, fit_width=1, fit_height=1)

    # --- WORKING SHEET: EMI SCHEDULE ---
    add_banner(
        ws,
        16,
        "EMI & Loan Amortization Schedule (360 Months / Prepayments)",
        "Track reducing-balance EMIs, extra monthly prepayments, lump-sum paydowns, and total interest saved.",
    )

    style_section_bar(ws, 5, 1, 3, "1. Loan Parameters (Inputs)")
    style_section_bar(ws, 5, 5, 7, "2. Prepayment Savings Dashboard")
    style_section_bar(ws, 5, 9, 11, "3. Sample Row & Usage Tip")

    loan_inputs = [
        ("Loan Type", "Home Loan", None),
        ("Loan Principal (₹)", 2500000, INR_INT),
        ("Annual Interest Rate", 0.085, "0.00%"),
        ("Tenure (Months, max 360)", 240, INT_FMT),
        ("First EMI Date", date(2026, 12, 1), DATE_IN),
        ("Extra Monthly Prepay (₹)", 5000, INR_INT),
        ("Monthly Interest Rate", "=C8/12", "0.000%"),
    ]
    for idx, (lbl, val, fmt) in enumerate(loan_inputs):
        r = 6 + idx
        ws.row_dimensions[r].height = 22
        ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=2)
        style_label(ws.cell(row=r, column=1, value=lbl), bold=(idx in (1, 6)))
        c = ws.cell(row=r, column=3, value=val)
        if str(val).startswith("="):
            style_formula(c, fmt, ALIGN_RIGHT, bold=True)
        else:
            style_input(c, fmt, ALIGN_RIGHT if fmt in (INR_INT, INT_FMT, "0.00%") else ALIGN_CENTER)

    add_dropdown(ws, "C6", "=Settings!$A$9:$A$13", prompt_title="Loan Type", prompt="Select loan category.")

    kpis = [
        ("Standard Monthly EMI (₹)", "=IFERROR(ROUND(-PMT(C12,C9,C7),2),0)", INR_INT),
        ("Standard Total Interest (₹)", "=MAX(0,ROUND(G6*C9-C7,2))", INR_INT),
        ("Actual Months to Payoff", '=COUNTIFS(E16:E375,">0")', INT_FMT),
        ("Actual Interest Paid (₹)", "=ROUND(SUM(F16:F375),2)", INR_INT),
        ("Total Interest Saved (₹)", "=MAX(0,G7-G9)", INR_INT),
        ("Months Shaved Off Tenure", "=MAX(0,C9-G8)", INT_FMT),
        ("Total Principal + Interest (₹)", "=ROUND(SUM(E16:E375),2)", INR_INT),
    ]
    for idx, (lbl, formula, fmt) in enumerate(kpis):
        r = 6 + idx
        ws.merge_cells(start_row=r, start_column=5, end_row=r, end_column=6)
        style_label(ws.cell(row=r, column=5, value=lbl), bold=(idx in (0, 4, 5)))
        c = ws.cell(row=r, column=7, value=formula)
        style_formula(c, fmt, ALIGN_RIGHT, bold=(idx in (0, 4, 5)))

    ws.merge_cells("I6:K11")
    note = ws.cell(
        row=6,
        column=9,
        value=(
            "Row 16 (Month 1) includes a SAMPLE ₹10,000 one-time prepayment in cell H16 so you can see extra payoff impact immediately. "
            "Set H16 to 0 or clear any yellow cells in H16:H375 to model regular EMIs only."
        ),
    )
    style_label(note, muted=True)

    # Monthly Schedule Header Row 15
    style_section_bar(ws, 14, 1, 11, "Monthly Amortization Schedule (Row 16 = SAMPLE lump-sum row; clear H16 to reset)")
    style_table_header(
        ws,
        15,
        [
            "Month",
            "EMI Date",
            "Opening Bal (₹)",
            "Base EMI (₹)",
            "Total Paid (₹)",
            "Interest (₹)",
            "Principal (₹)",
            "Lump Sum (₹)",
            "Closing Bal (₹)",
            "Cum. Interest (₹)",
            "Loan Year",
        ],
    )

    for idx in range(360):
        r = 16 + idx
        m = idx + 1
        ws.row_dimensions[r].height = 19
        style_formula(ws.cell(row=r, column=1, value=m), "0", ALIGN_CENTER)
        style_formula(ws.cell(row=r, column=2, value=f"=EDATE($C$10,A{r}-1)"), DATE_IN, ALIGN_CENTER)
        open_formula = "=IF(1>$C$9,0,$C$7)" if m == 1 else f"=IF(A{r}>$C$9,0,I{r-1})"
        style_formula(ws.cell(row=r, column=3, value=open_formula), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=4, value=f"=IF(C{r}<=0.01,0,MIN($G$6,C{r}+F{r}))"), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=5, value=f"=IF(C{r}<=0.01,0,F{r}+G{r})"), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=6, value=f"=IF(C{r}<=0.01,0,ROUND(C{r}*$C$12,2))"), INR_INT, ALIGN_RIGHT)
        style_formula(
            ws.cell(row=r, column=7, value=f'=IF(C{r}<=0.01,0,MIN(C{r},MAX(0,D{r}-F{r})+$C$11+IF(H{r}="",0,H{r})))'),
            INR_INT,
            ALIGN_RIGHT,
        )
        style_input(ws.cell(row=r, column=8, value=10000 if m == 1 else None), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=9, value=f"=ROUND(MAX(0,C{r}-G{r}),2)"), INR_INT, ALIGN_RIGHT)
        cum_formula = f"=F{r}" if m == 1 else f"=J{r-1}+F{r}"
        style_formula(ws.cell(row=r, column=10, value=cum_formula), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=11, value=f"=INT((A{r}-1)/12)+1"), "0", ALIGN_CENTER)

    # Yearly Summary Table on right side (Columns M..P, Rows 23..44) so Chart fits above cleanly in M5:P21!
    style_section_bar(ws, 23, 13, 16, "Year-by-Year Loan Breakdown (Years 1–20)")
    style_table_header(ws, 24, ["Year", "Principal (₹)", "Interest (₹)", "Outflow (₹)"], start_col=13)
    for yr in range(1, 21):
        r = 24 + yr
        style_formula(ws.cell(row=r, column=13, value=yr), "0", ALIGN_CENTER)
        style_formula(ws.cell(row=r, column=14, value=f"=SUMIFS($G$16:$G$375,$K$16:$K$375,M{r})"), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=15, value=f"=SUMIFS($F$16:$F$375,$K$16:$K$375,M{r})"), INR_INT, ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=16, value=f"=N{r}+O{r}"), INR_INT, ALIGN_RIGHT)

    add_negative_red_cf(ws, "I16:I375")

    chart = make_bar_chart("Annual Principal vs Interest Paid (₹)", y_title="Amount (₹)", width=15.0, height=9.2)
    chart.grouping = "stacked"
    chart.overlap = 100
    data_ref = Reference(ws, min_col=14, min_row=24, max_col=15, max_row=44)
    cats_ref = Reference(ws, min_col=13, min_row=25, max_row=44)
    chart.add_data(data_ref, titles_from_data=True)
    chart.set_categories(cats_ref)
    ws.add_chart(chart, "M5")

    configure_sheet(
        ws,
        {
            "A": 8,
            "B": 13,
            "C": 16,
            "D": 14,
            "E": 15,
            "F": 14,
            "G": 14,
            "H": 15,
            "I": 16,
            "J": 16,
            "K": 10,
            "L": 3,
            "M": 8,
            "N": 15,
            "O": 15,
            "P": 15,
        },
        landscape=True,
        fit_width=1,
        fit_height=0,
        freeze="A16",
    )

    out = Path(out_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out)
    return out
