"""31-Day Habit Tracker template (Work category)."""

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
    BORDER_HEADER,
    DATE_IN,
    OK_GREEN_BG,
    OK_GREEN_FG,
    PCT_FMT,
    WARN_AMBER_BG,
    WARN_AMBER_FG,
    add_banner,
    add_dropdown,
    add_instructions_sheet,
    add_status_cf,
    configure_sheet,
    create_workbook,
    make_line_chart,
    style_formula,
    style_input,
    style_label,
    style_section_bar,
    style_table_header,
)

META = {
    "slug": "31-day-habit-tracker",
    "title": "31-Day Habit Tracker Spreadsheet Template",
    "seoTitle": "31-Day Habit Tracker (Excel & Sheets)",
    "description": "Free 31-day daily habit tracker Excel and Google Sheets template with dynamic calendar headers, COUNTIFS streaks, and trend chart.",
    "category": "Work",
    "keywords": [
        "31 day habit tracker excel free",
        "habit tracker google sheets template",
        "daily routine consistency tracker",
        "monthly habit tracker spreadsheet",
    ],
    "primarySheet": "Habit Tracker",
    "hasDisclaimer": False,
    "relatedTools": [
        {"label": "Pomodoro Timer", "href": "/pomodoro-timer"},
        {"label": "Working Days Calculator", "href": "/working-days-calculator"},
        {"label": "Countdown to Date", "href": "/countdown-to-date"},
        {"label": "Date Difference Calculator", "href": "/date-difference-calculator"},
    ],
    "steps": [
        "Set the Month number (1–12), Year, and Target Pass % on the Settings tab — all 31 calendar dates and weekday abbreviations update automatically.",
        "Overwrite or clear Row 12 (the marked SAMPLE habit) and list up to 15 daily habits with Category dropdowns and monthly day targets.",
        "Mark each completed day with 1 (or 0 for skipped) using the cell dropdowns across columns E through AI.",
        "Monitor Done Days, Target %, Status badges, and the Daily Consistency Trend line chart at the bottom of the sheet.",
    ],
    "faqs": [
        {
            "question": "What happens in months with fewer than 31 days like February or April?",
            "answer": "Calendar header formulas use DATE and MONTH checks so any extra columns beyond the month's last day automatically display blank instead of rolling into the next month.",
        },
        {
            "question": "Why does the tracker use 1 and 0 instead of checkboxes?",
            "answer": "Numeric 1/0 dropdowns work identically in Microsoft Excel, Google Sheets, LibreOffice Calc, and mobile spreadsheet apps while cleanly driving COUNTIFS sums and percentage trend charts.",
        },
        {
            "question": "Can I add more than 15 habits to the tracker?",
            "answer": "Yes. Unprotect the sheet from Review or Format menus, insert rows above row 27, and copy down formulas in Done Days, Target %, and Status.",
        },
        {
            "question": "How do I reset the marked sample habit row?",
            "answer": "Select Row 12 (the sample Deep Work row) across Habit Name through Day 31, clear those light-yellow input cells, and enter your own first habit.",
        },
    ],
}

HABIT_CATS = ["Deep Work", "Health & Fitness", "Skill & Reading", "Mindfulness", "Operations & Admin"]


def build(out_path: str | Path) -> Path:
    wb = create_workbook()
    ws = wb.active
    ws.title = "Habit Tracker"

    ws_inst = add_instructions_sheet(
        wb,
        META["title"],
        [
            "Set the Month (1-12), Year, and Target Completion % on the Settings sheet; all 31 calendar dates update dynamically.",
            "Replace or clear Row 12 (marked SAMPLE) on Habit Tracker and type up to 15 daily habits with Monthly Day Targets.",
            "Record 1 (Done) or 0 (Missed) in light-yellow day cells using the dropdown across columns E to AI.",
            "Do not edit light-grey cells: Done Days, Target %, Status, and Daily Consistency Trend Chart compute automatically.",
        ],
    )
    ws_set = wb.create_sheet("Settings")
    wb._sheets = [ws_inst, ws, ws_set]

    # --- SETTINGS SHEET ---
    add_banner(ws_set, 5, "31-Day Habit Tracker — Settings & Categories", "Configure tracking month, year, completion threshold, and categories.")
    style_label(ws_set.cell(row=5, column=1, value="Tracking Month (1-12)"), bold=True)
    style_input(ws_set.cell(row=5, column=2, value=12), "0", ALIGN_CENTER)
    style_label(ws_set.cell(row=6, column=1, value="Tracking Year"), bold=True)
    style_input(ws_set.cell(row=6, column=2, value=2026), "0", ALIGN_CENTER)
    style_label(ws_set.cell(row=7, column=1, value="Target Pass Rate"), bold=True)
    style_input(ws_set.cell(row=7, column=2, value=0.80), PCT_FMT, ALIGN_CENTER)
    style_label(ws_set.cell(row=8, column=1, value="Calendar Reference"), bold=True)
    style_input(ws_set.cell(row=8, column=2, value=date(2026, 12, 4)), DATE_IN, ALIGN_CENTER)

    style_section_bar(ws_set, 5, 4, 4, "Habit Categories")
    style_table_header(ws_set, 6, ["Category"], start_col=4)
    for idx, cat in enumerate(HABIT_CATS):
        style_input(ws_set.cell(row=7 + idx, column=4, value=cat), None, ALIGN_LEFT)

    configure_sheet(ws_set, {"A": 24, "B": 16, "C": 4, "D": 24, "E": 12}, landscape=True, fit_width=1, fit_height=1)

    # --- WORKING SHEET: HABIT TRACKER ---
    MAX_COL = 38  # A..AL (38 cols: # + Habit + Category + Target + 31 days + Done + Target% + Status)
    add_banner(
        ws,
        MAX_COL,
        "31-Day Habit & Consistency Tracker",
        "Mark 1 for completed days and 0 for skipped days across 31 dates; Row 12 is a marked sample habit.",
    )

    # KPI Row 5..6
    style_section_bar(ws, 5, 1, 20, "Monthly Overview (Live Formulas)")
    ws.merge_cells("A6:B6")
    style_label(ws.cell(row=6, column=1, value="Month Start"), bold=True)
    ws.merge_cells("C6:D6")
    style_formula(ws.cell(row=6, column=3, value="=DATE(Settings!B6,Settings!B5,1)"), DATE_IN, ALIGN_CENTER, bold=True)

    ws.merge_cells("E6:G6")
    style_label(ws.cell(row=6, column=5, value="Active Habits"), bold=True)
    ws.merge_cells("H6:I6")
    style_formula(ws.cell(row=6, column=8, value='=COUNTIFS(B12:B26,"<>")'), "0", ALIGN_CENTER, bold=True)

    ws.merge_cells("J6:L6")
    style_label(ws.cell(row=6, column=10, value="Check-Ins (1s)"), bold=True)
    ws.merge_cells("M6:N6")
    style_formula(ws.cell(row=6, column=13, value="=SUM(AJ12:AJ26)"), "0", ALIGN_CENTER, bold=True)

    ws.merge_cells("O6:Q6")
    style_label(ws.cell(row=6, column=15, value="Avg Goal %"), bold=True)
    ws.merge_cells("R6:T6")
    style_formula(ws.cell(row=6, column=18, value='=IFERROR(AVERAGE(AK12:AK26),0)'), PCT_FMT, ALIGN_CENTER, bold=True)
    ws.row_dimensions[6].height = 24

    # Table Header Rows 9..11 (Date day num, Weekday name, Column Headers)
    style_section_bar(ws, 8, 1, MAX_COL, "Daily 31-Day Habit Grid (Mark 1 = Done, 0 = Missed)")

    ws.merge_cells("A9:A11")
    ws.merge_cells("B9:B11")
    ws.merge_cells("C9:C11")
    ws.merge_cells("D9:D11")
    for col, title in [(1, "#"), (2, "Habit Name"), (3, "Category"), (4, "Goal")]:
        style_table_header(ws, 9, [title], start_col=col)
        ws.cell(row=10, column=col).border = BORDER_HEADER
        ws.cell(row=11, column=col).border = BORDER_HEADER

    # Columns E (5) to AI (35) = Days 1..31
    for day in range(1, 32):
        col = 4 + day
        col_let = get_column_letter(col)
        # Row 9: Day date (d format), blank if beyond month end
        c_date = ws.cell(
            row=9,
            column=col,
            value=f'=IF(MONTH(DATE(Settings!$B$6,Settings!$B$5,{day}))=Settings!$B$5,DATE(Settings!$B$6,Settings!$B$5,{day}),"")',
        )
        style_formula(c_date, "d", ALIGN_CENTER, bold=True)
        # Row 10: Day number simple fallback & weekday in Row 11
        c_wk = ws.cell(row=10, column=col, value=f'=IF({col_let}9="","",TEXT({col_let}9,"ddd"))')
        style_formula(c_wk, None, ALIGN_CENTER)
        c_hdr = ws.cell(row=11, column=col, value=f"D{day}")
        style_table_header(ws, 11, [f"D{day}"], start_col=col)

    for col, title in [(36, "Done"), (37, "Goal %"), (38, "Status")]:
        ws.merge_cells(start_row=9, start_column=col, end_row=11, end_column=col)
        style_table_header(ws, 9, [title], start_col=col)

    ws.row_dimensions[9].height = 20
    ws.row_dimensions[10].height = 18
    ws.row_dimensions[11].height = 20

    # Sample day marks on Row 12 (15 habits rows 12..26)
    sample_marks = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1]
    for idx in range(15):
        r = 12 + idx
        is_sample = idx == 0
        ws.row_dimensions[r].height = 28 if is_sample else 20
        style_formula(ws.cell(row=r, column=1, value=idx + 1), "0", ALIGN_CENTER)
        style_input(
            ws.cell(row=r, column=2, value="SAMPLE — 45m Deep Work Block (clear to start)" if is_sample else None),
            None,
            ALIGN_LEFT,
        )
        style_input(ws.cell(row=r, column=3, value="Deep Work" if is_sample else None), None, ALIGN_CENTER)
        style_input(ws.cell(row=r, column=4, value=24 if is_sample else None), "0", ALIGN_CENTER)

        for day_idx in range(31):
            col = 5 + day_idx
            val = sample_marks[day_idx] if is_sample else None
            style_input(ws.cell(row=r, column=col, value=val), "0", ALIGN_CENTER)

        style_formula(ws.cell(row=r, column=36, value=f"=COUNTIFS(E{r}:AI{r},1)"), "0", ALIGN_CENTER, bold=True)
        style_formula(ws.cell(row=r, column=37, value=f'=IF(D{r}="","",IFERROR(AJ{r}/D{r},0))'), PCT_FMT, ALIGN_RIGHT)
        style_formula(
            ws.cell(row=r, column=38, value=f'=IF(B{r}="","",IF(AK{r}>=Settings!$B$7,"On Target","Keep Going"))'),
            None,
            ALIGN_CENTER,
        )

    # Bottom Daily Totals Rows 27..29
    ws.merge_cells("A27:C27")
    style_label(ws.cell(row=27, column=1, value="DAILY COMPLETED HABITS"), bold=True, align=ALIGN_RIGHT)
    style_formula(ws.cell(row=27, column=4, value="=SUM(D12:D26)"), "0", ALIGN_CENTER, total=True)

    ws.merge_cells("A28:D28")
    style_label(ws.cell(row=28, column=1, value="ACTIVE HABITS COUNT"), bold=True, align=ALIGN_RIGHT)

    ws.merge_cells("A29:D29")
    style_label(ws.cell(row=29, column=1, value="DAILY COMPLETION RATE (%)"), bold=True, align=ALIGN_RIGHT)

    for day_idx in range(31):
        col = 5 + day_idx
        cl = get_column_letter(col)
        style_formula(ws.cell(row=27, column=col, value=f"=COUNTIFS({cl}12:{cl}26,1)"), "0", ALIGN_CENTER, total=True)
        style_formula(ws.cell(row=28, column=col, value=f'=COUNTIFS($B$12:$B$26,"<>")'), "0", ALIGN_CENTER)
        style_formula(ws.cell(row=29, column=col, value=f"=IFERROR({cl}27/{cl}28,0)"), "0%", ALIGN_CENTER, bold=True)

    style_formula(ws.cell(row=27, column=36, value="=SUM(AJ12:AJ26)"), "0", ALIGN_CENTER, total=True)
    style_formula(ws.cell(row=27, column=37, value="=IFERROR(AVERAGE(AK12:AK26),0)"), PCT_FMT, ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=27, column=38, value="Summary"), None, ALIGN_CENTER, total=True)

    add_dropdown(ws, "C12:C26", "=Settings!$D$7:$D$11", prompt_title="Category", prompt="Pick habit category.")
    add_dropdown(ws, "E12:AI26", '"1,0"', prompt_title="Habit Mark", prompt="Enter 1 for Done or 0 for Skipped.")

    add_status_cf(ws, "E12:AI26", "1", bg=OK_GREEN_BG, fg=OK_GREEN_FG)
    add_status_cf(ws, "E12:AI26", "0", bg=WARN_AMBER_BG, fg=WARN_AMBER_FG)
    add_status_cf(ws, "AL12:AL26", "On Target", bg=OK_GREEN_BG, fg=OK_GREEN_FG)
    add_status_cf(ws, "AL12:AL26", "Keep Going", bg=ALERT_RED_BG, fg=ALERT_RED_FG)

    # Line Chart placed below rows 31..46 spanning columns B..AI
    chart = make_line_chart("Daily Habit Consistency Rate (Days 1–31)", y_title="Completion %", width=26.0, height=7.5)
    data_ref = Reference(ws, min_col=4, min_row=29, max_col=35, max_row=29)
    cats_ref = Reference(ws, min_col=5, min_row=11, max_col=35, max_row=11)
    chart.add_data(data_ref, from_rows=True, titles_from_data=True)
    chart.set_categories(cats_ref)
    ws.add_chart(chart, "B31")

    widths = {"A": 5, "B": 30, "C": 16, "D": 7, "AJ": 7, "AK": 9, "AL": 13}
    for day in range(1, 32):
        widths[get_column_letter(4 + day)] = 5.0

    configure_sheet(ws, widths, landscape=True, fit_width=1, fit_height=1, freeze="E12")

    out = Path(out_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out)
    return out
