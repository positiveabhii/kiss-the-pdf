"""Weekly Study Timetable template (Students category)."""

from __future__ import annotations

from datetime import date
from pathlib import Path
from openpyxl.chart import Reference

from scripts.templates.common import (
    ALIGN_CENTER,
    ALIGN_LEFT,
    ALIGN_RIGHT,
    ALERT_RED_BG,
    ALERT_RED_FG,
    DATE_IN,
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
    "slug": "study-timetable",
    "title": "Weekly Study Timetable Spreadsheet Template",
    "seoTitle": "Study Timetable Template (Excel & Sheets)",
    "description": "Free weekly study timetable Excel and Google Sheets template with subject dropdowns, COUNTIFS weekly hour goals, and study balance chart.",
    "category": "Students",
    "keywords": [
        "study timetable excel template",
        "weekly study planner google sheets",
        "exam preparation schedule spreadsheet",
        "subject hours tracker students",
    ],
    "primarySheet": "Study Timetable",
    "hasDisclaimer": False,
    "relatedTools": [
        {"label": "CGPA to Percentage Calculator", "href": "/cgpa-to-percentage-calculator"},
        {"label": "GPA Calculator", "href": "/gpa-calculator"},
        {"label": "Pomodoro Timer", "href": "/pomodoro-timer"},
        {"label": "Countdown to Date", "href": "/countdown-to-date"},
    ],
    "steps": [
        "Open Settings and enter your Exam / Term Goal, Slot Length (hours per block), and your customizable subject list with target weekly hours.",
        "Return to Study Timetable and select subjects from the dropdown across Monday through Sunday time blocks.",
        "Overwrite or clear Row 11 (the marked SAMPLE morning slot row) to start with an empty personalized weekly grid.",
        "Check Scheduled vs Target Hours per subject in Columns K–N and review the Subject Balance Bar Chart on the right.",
    ],
    "faqs": [
        {
            "question": "Can I enter my own exam subjects instead of the sample list?",
            "answer": "Yes. Edit column A on the Settings tab with your own UPSC, JEE, NEET, CA, or semester subjects—every timetable dropdown and COUNTIFS formula updates immediately.",
        },
        {
            "question": "How are weekly study hours calculated automatically?",
            "answer": "The summary table counts each subject's appearances across all 70 Monday–Sunday blocks using COUNTIFS and multiplies by the configurable Slot Hours cell in Settings.",
        },
        {
            "question": "Do Breaks count toward my scheduled study hours?",
            "answer": "No. The bottom daily totals exclude cells labeled Break so your daily and weekly study totals reflect genuine study hours.",
        },
        {
            "question": "Does this timetable work offline in Excel and online in Google Sheets?",
            "answer": "Yes. Only standard COUNTIFS, SUM, IF, and IFERROR formulas plus dropdown lists are used, ensuring clean compatibility across Excel, LibreOffice, and Google Sheets.",
        },
    ],
}

DEFAULT_SUBJECTS = [
    ("Subject 1 (Core)", "High", 10.5),
    ("Subject 2 (Quant / Math)", "High", 9.0),
    ("Subject 3 (Reading / GS)", "Medium", 7.5),
    ("Subject 4 (Elective)", "Medium", 6.0),
    ("Revision & Flashcards", "High", 6.0),
    ("Mock Test & Analysis", "High", 4.5),
    ("Break", "Low", 0.0),
]

TIME_SLOTS = [
    "06:00 - 07:30 (SAMPLE ROW)",
    "07:45 - 09:15",
    "09:30 - 11:00",
    "11:15 - 12:45",
    "14:00 - 15:30",
    "15:45 - 17:15",
    "17:30 - 19:00",
    "19:30 - 21:00",
    "21:15 - 22:45",
]


def build(out_path: str | Path) -> Path:
    wb = create_workbook()
    ws = wb.active
    ws.title = "Study Timetable"

    ws_inst = add_instructions_sheet(
        wb,
        META["title"],
        [
            "Customize your Subject Names, Priority, Weekly Target Hours, and Hours per Time Slot in light-yellow cells on the Settings sheet.",
            "On Study Timetable, choose a Subject from the dropdown inside each Monday–Sunday slot (light yellow cells).",
            "Row 11 (06:00 - 07:30) holds clearly marked SAMPLE entries — clear B11:H11 or overwrite them with your real morning plan.",
            "Daily hours (excluding Breaks), subject totals (COUNTIFS), goal variance, and the chart update automatically.",
        ],
    )
    ws_set = wb.create_sheet("Settings")
    wb._sheets = [ws_inst, ws, ws_set]

    # --- SETTINGS SHEET ---
    add_banner(ws_set, 5, "Study Timetable — Subjects & Weekly Targets", "Customize subject list (leave empty or rename anytime) and slot duration.")
    style_label(ws_set.cell(row=5, column=1, value="Plan Updated As Of"), bold=True)
    style_input(ws_set.cell(row=5, column=2, value=date(2026, 12, 4)), DATE_IN, ALIGN_CENTER)
    style_label(ws_set.cell(row=6, column=1, value="Hours per Time Block"), bold=True)
    style_input(ws_set.cell(row=6, column=2, value=1.5), "0.0", ALIGN_CENTER)

    style_section_bar(ws_set, 8, 1, 3, "Customizable Subjects & Weekly Target Hours")
    style_table_header(ws_set, 9, ["Subject / Block Type", "Priority", "Weekly Target (Hrs)"], start_col=1)
    for idx in range(10):
        r = 10 + idx
        if idx < len(DEFAULT_SUBJECTS):
            subj, prio, hrs = DEFAULT_SUBJECTS[idx]
        else:
            subj, prio, hrs = None, None, None
        style_input(ws_set.cell(row=r, column=1, value=subj), None, ALIGN_LEFT)
        style_input(ws_set.cell(row=r, column=2, value=prio), None, ALIGN_CENTER)
        style_input(ws_set.cell(row=r, column=3, value=hrs), "0.0", ALIGN_RIGHT)
        ws_set.row_dimensions[r].height = 20

    add_dropdown(ws_set, "B10:B19", '"High,Medium,Low"', prompt_title="Priority", prompt="Pick High, Medium, or Low.")
    configure_sheet(ws_set, {"A": 28, "B": 14, "C": 20, "D": 12, "E": 12}, landscape=True, fit_width=1, fit_height=1)

    # --- WORKING SHEET: STUDY TIMETABLE ---
    add_banner(
        ws,
        14,
        "Weekly Study Timetable & Subject Hours Tracker",
        "Select subjects from dropdowns across Mon–Sun slots; track weekly hours against your target per subject.",
    )

    # Overview Meta & KPIs Rows 5..7
    style_section_bar(ws, 5, 1, 8, "1. Exam / Term Metadata & Total Focus KPIs")
    style_section_bar(ws, 5, 10, 14, "2. Subject Balance Overview")

    style_label(ws.cell(row=6, column=1, value="Student / Exam Goal"), bold=True)
    ws.merge_cells("B6:D6")
    style_input(ws.cell(row=6, column=2, value="Semester Finals / Competitive Prep"), None, ALIGN_LEFT)
    style_label(ws.cell(row=6, column=5, value="Week Starting"), bold=True)
    style_input(ws.cell(row=6, column=6, value=date(2026, 12, 7)), DATE_IN, ALIGN_CENTER)
    style_label(ws.cell(row=6, column=7, value="Slot Hours"), bold=True)
    style_formula(ws.cell(row=6, column=8, value="=Settings!B6"), "0.0", ALIGN_CENTER)

    style_label(ws.cell(row=7, column=1, value="Planned Weekly Hrs"), bold=True)
    style_formula(ws.cell(row=7, column=2, value="=SUM(B20:H20)"), "0.0", ALIGN_CENTER, bold=True)
    style_label(ws.cell(row=7, column=3, value="Target Weekly Hrs"), bold=True)
    style_formula(ws.cell(row=7, column=4, value='=SUMIFS(K10:K19,J10:J19,"<>Break")'), "0.0", ALIGN_CENTER, bold=True)
    style_label(ws.cell(row=7, column=5, value="Goal Coverage %"), bold=True)
    style_formula(ws.cell(row=7, column=6, value="=IFERROR(B7/D7,0)"), PCT_FMT, ALIGN_CENTER, bold=True)
    style_label(ws.cell(row=7, column=7, value="Scheduled Blocks"), bold=True)
    style_formula(ws.cell(row=7, column=8, value='=COUNTIFS(B11:H19,"<>")-COUNTIFS(B11:H19,"Break")'), "0", ALIGN_CENTER, bold=True)

    ws.merge_cells("J6:N7")
    style_label(
        ws.cell(row=6, column=10, value="Customize subject names in Settings!A10:A19. Row 11 below holds a clearly marked SAMPLE row; clear B11:H11 to start fresh."),
        muted=True,
    )

    # Weekly Timetable Grid (Left: Columns A..H, Header Row 10, Slots Rows 11..19, Daily Totals Row 20)
    style_section_bar(ws, 9, 1, 8, "Weekly Schedule Grid (Mon–Sun Dropdowns)")
    style_table_header(ws, 10, ["Time Block", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])

    sample_row_vals = [
        "Subject 1 (Core)",
        "Subject 2 (Quant / Math)",
        "Subject 1 (Core)",
        "Subject 2 (Quant / Math)",
        "Subject 3 (Reading / GS)",
        "Mock Test & Analysis",
        "Revision & Flashcards",
    ]

    for idx, slot_lbl in enumerate(TIME_SLOTS):
        r = 11 + idx
        is_sample = idx == 0
        ws.row_dimensions[r].height = 22
        style_input(ws.cell(row=r, column=1, value=slot_lbl), None, ALIGN_LEFT)
        for day_c in range(2, 9):
            val = sample_row_vals[day_c - 2] if is_sample else None
            style_input(ws.cell(row=r, column=day_c, value=val), None, ALIGN_CENTER)

    # Row 20: Daily Study Hours (excl. Break)
    ws.row_dimensions[20].height = 22
    style_label(ws.cell(row=20, column=1, value="Daily Study Hrs (excl. Break)"), bold=True)
    for day_c, col_let in [(2, "B"), (3, "C"), (4, "D"), (5, "E"), (6, "F"), (7, "G"), (8, "H")]:
        style_formula(
            ws.cell(
                row=20,
                column=day_c,
                value=f'=(COUNTIFS({col_let}11:{col_let}19,"<>")-COUNTIFS({col_let}11:{col_let}19,"Break"))*Settings!$B$6',
            ),
            "0.0",
            ALIGN_CENTER,
            total=True,
        )

    add_dropdown(ws, "B11:H19", "=Settings!$A$10:$A$19", prompt_title="Subject", prompt="Pick subject or Break.")
    add_status_cf(ws, "B11:H19", "Break", bg=WARN_AMBER_BG, fg=WARN_AMBER_FG)
    add_status_cf(ws, "B11:H19", "Mock Test & Analysis", bg=OK_GREEN_BG, fg=OK_GREEN_FG)

    # Right Side: Subject Target vs Planned Hours (Cols J..N, Rows 9..20)
    style_section_bar(ws, 9, 10, 14, "Subject Weekly Target vs Planned Hours")
    style_table_header(ws, 10, ["Subject", "Target (h)", "Planned (h)", "Diff (h)", "Status"], start_col=10)
    for idx in range(9):
        r = 11 + idx
        sr = 10 + idx
        style_formula(ws.cell(row=r, column=10, value=f'=IF(Settings!A{sr}="","",Settings!A{sr})'), None, ALIGN_LEFT)
        style_formula(ws.cell(row=r, column=11, value=f'=IF(J{r}="","",Settings!C{sr})'), "0.0", ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=12, value=f'=IF(J{r}="","",COUNTIFS($B$11:$H$19,J{r})*Settings!$B$6)'), "0.0", ALIGN_RIGHT)
        style_formula(ws.cell(row=r, column=13, value=f'=IF(J{r}="","",L{r}-K{r})'), "0.0", ALIGN_RIGHT)
        style_formula(
            ws.cell(row=r, column=14, value=f'=IF(J{r}="","",IF(J{r}="Break","Rest",IF(L{r}>=K{r},"Goal Met","Add Slots")))'),
            None,
            ALIGN_CENTER,
        )

    # Row 20 Total Subject Hours
    style_label(ws.cell(row=20, column=10, value="TOTAL STUDY"), bold=True)
    style_formula(ws.cell(row=20, column=11, value='=SUMIFS(K11:K19,J11:J19,"<>Break")'), "0.0", ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=20, column=12, value='=SUMIFS(L11:L19,J11:J19,"<>Break")'), "0.0", ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=20, column=13, value="=L20-K20"), "0.0", ALIGN_RIGHT, total=True)
    style_formula(ws.cell(row=20, column=14, value='=IF(L20>=K20,"On Track","Under Goal")'), None, ALIGN_CENTER, total=True)

    # Note: fix overview cell references D7 to K11:K19 / J11:J19!
    ws["D7"].value = '=SUMIFS(K11:K19,J11:J19,"<>Break")'

    add_negative_red_cf(ws, "M11:M20")
    add_status_cf(ws, "N11:N20", "Goal Met", bg=OK_GREEN_BG, fg=OK_GREEN_FG)
    add_status_cf(ws, "N11:N20", "Add Slots", bg=ALERT_RED_BG, fg=ALERT_RED_FG)

    # Bar Chart cleanly placed below the timetable (Row 22..36)
    chart = make_bar_chart("Target vs Planned Weekly Study Hours by Subject", y_title="Hours / Week", width=24.0, height=7.8)
    data_ref = Reference(ws, min_col=11, min_row=10, max_col=12, max_row=16)
    cats_ref = Reference(ws, min_col=10, min_row=11, max_row=16)
    chart.add_data(data_ref, titles_from_data=True)
    chart.set_categories(cats_ref)
    ws.add_chart(chart, "A22")

    configure_sheet(
        ws,
        {
            "A": 25,
            "B": 18,
            "C": 18,
            "D": 18,
            "E": 18,
            "F": 18,
            "G": 18,
            "H": 18,
            "I": 3,
            "J": 24,
            "K": 11,
            "L": 11,
            "M": 10,
            "N": 13,
        },
        landscape=True,
        fit_width=1,
        fit_height=1,
        freeze="B11",
    )

    out = Path(out_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out)
    return out
