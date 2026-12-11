"""Shared openpyxl builders, styles, Indian formats, and protection helpers."""

from __future__ import annotations

from datetime import date
from openpyxl import Workbook
from openpyxl.chart import BarChart, LineChart
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Protection, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.worksheet import Worksheet

# Color palette — crisp, accessible, Neo-Brutalist-inspired neutral + butter input
NAVY_HEADER = "1E293B"
DARK_INK = "0F172A"
SLATE_SUB = "334155"
INPUT_YELLOW = "FFF9C4"     # Light yellow for editable input cells
FORMULA_GREY = "EEF2F6"     # Light grey for locked formula cells
TOTAL_BG = "E2E8F0"
STRIPE_BG = "F8FAFC"
ALERT_RED_BG = "FEE2E2"
ALERT_RED_FG = "991B1B"
OK_GREEN_BG = "DCFCE7"
OK_GREEN_FG = "166534"
WARN_AMBER_BG = "FEF3C7"
WARN_AMBER_FG = "92400E"
SAMPLE_TINT = "FFFBEB"
ACCENT_BLUE_BG = "DBEAFE"
ACCENT_VIOLET_BG = "EDE9FE"
BORDER_COLOR = "CBD5E1"
THICK_INK = "0F172A"

# Indian currency & date number formats (compatible across Excel, LibreOffice, Google Sheets)
# Uses explicit Indian lakh & crore digit grouping with Rupee symbol.
INR_INT = '[$₹-4009]#,##0'
INR_DEC = '[$₹-4009]#,##0.00'
DATE_IN = "dd/mm/yyyy"
PCT_FMT = "0.0%"
PCT_1_FMT = "0.0%"
INT_FMT = "#,##0"

THIN_SIDE = Side(style="thin", color=BORDER_COLOR)
INK_MED = Side(style="medium", color=THICK_INK)
INK_THIN = Side(style="thin", color=THICK_INK)
DOUBLE_SIDE = Side(style="double", color=THICK_INK)

BORDER_CELL = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=THIN_SIDE)
BORDER_INPUT = Border(left=INK_THIN, right=INK_THIN, top=INK_THIN, bottom=INK_THIN)
BORDER_TOTAL = Border(left=THIN_SIDE, right=THIN_SIDE, top=INK_MED, bottom=DOUBLE_SIDE)
BORDER_HEADER = Border(left=THIN_SIDE, right=THIN_SIDE, top=INK_MED, bottom=INK_MED)

FONT_FAMILY = "Calibri"

FONT_TITLE = Font(name=FONT_FAMILY, size=16, bold=True, color="FFFFFF")
FONT_SUBTITLE = Font(name=FONT_FAMILY, size=10, italic=True, color="E2E8F0")
FONT_SECTION = Font(name=FONT_FAMILY, size=11, bold=True, color=DARK_INK)
FONT_TH = Font(name=FONT_FAMILY, size=10, bold=True, color="FFFFFF")
FONT_BODY = Font(name=FONT_FAMILY, size=10, bold=False, color=DARK_INK)
FONT_MUTED = Font(name=FONT_FAMILY, size=9, italic=True, color="475569")
FONT_INPUT = Font(name=FONT_FAMILY, size=10, bold=False, color="1E3A8A")
FONT_FORMULA = Font(name=FONT_FAMILY, size=10, bold=False, color=DARK_INK)
FONT_TOTAL = Font(name=FONT_FAMILY, size=10, bold=True, color=DARK_INK)
FONT_BADGE = Font(name=FONT_FAMILY, size=9, bold=True, color=WARN_AMBER_FG)

FILL_TITLE = PatternFill("solid", fgColor=NAVY_HEADER)
FILL_TH = PatternFill("solid", fgColor=SLATE_SUB)
FILL_SECTION = PatternFill("solid", fgColor=ACCENT_BLUE_BG)
FILL_INPUT = PatternFill("solid", fgColor=INPUT_YELLOW)
FILL_FORMULA = PatternFill("solid", fgColor=FORMULA_GREY)
FILL_TOTAL = PatternFill("solid", fgColor=TOTAL_BG)
FILL_STRIPE = PatternFill("solid", fgColor=STRIPE_BG)
FILL_WHITE = PatternFill("solid", fgColor="FFFFFF")
FILL_WARN = PatternFill("solid", fgColor=WARN_AMBER_BG)
FILL_SAMPLE = PatternFill("solid", fgColor=SAMPLE_TINT)
FILL_OK = PatternFill("solid", fgColor=OK_GREEN_BG)

ALIGN_LEFT = Alignment(horizontal="left", vertical="center", wrap_text=True)
ALIGN_RIGHT = Alignment(horizontal="right", vertical="center", wrap_text=True)
ALIGN_CENTER = Alignment(horizontal="center", vertical="center", wrap_text=True)

PROT_LOCKED = Protection(locked=True)
PROT_UNLOCKED = Protection(locked=False)


def create_workbook() -> Workbook:
    wb = Workbook()
    wb.calculation.calcMode = "auto"
    wb.calculation.fullCalcOnLoad = True
    # Remove default sheet later or repurpose; callers rename wb.active
    return wb


def configure_sheet(
    ws: Worksheet,
    col_widths: dict[str, float],
    *,
    landscape: bool = True,
    fit_width: int = 1,
    fit_height: int = 0,
    freeze: str | None = None,
    protect: bool = True,
) -> None:
    ws.views.sheetView[0].showGridLines = True
    for col, w in col_widths.items():
        ws.column_dimensions[col].width = w
    if freeze:
        ws.freeze_panes = freeze
    ws.page_setup.orientation = ws.ORIENTATION_LANDSCAPE if landscape else ws.ORIENTATION_PORTRAIT
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth = fit_width
    ws.page_setup.fitToHeight = fit_height
    if protect:
        ws.protection.sheet = True
        ws.protection.selectLockedCells = True
        ws.protection.selectUnlockedCells = True
        ws.protection.formatCells = True
        ws.protection.sort = True
        ws.protection.autoFilter = True


def add_banner(ws: Worksheet, max_col: int, title: str, subtitle: str) -> int:
    end_col = get_column_letter(max_col)
    ws.merge_cells(f"A1:{end_col}1")
    ws.merge_cells(f"A2:{end_col}2")
    c1 = ws["A1"]
    c1.value = title
    c1.font = FONT_TITLE
    c1.fill = FILL_TITLE
    c1.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    c1.protection = PROT_LOCKED
    ws.row_dimensions[1].height = 30

    c2 = ws["A2"]
    c2.value = subtitle
    c2.font = FONT_SUBTITLE
    c2.fill = FILL_TITLE
    c2.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    c2.protection = PROT_LOCKED
    ws.row_dimensions[2].height = 20

    # Color guide strip in row 3
    ws.merge_cells(f"A3:{end_col}3")
    c3 = ws["A3"]
    c3.value = "Legend: Light Yellow = Editable Input Cells   |   Light Grey = Locked Auto-Formulas   |   Sample Row is marked and safe to clear"
    c3.font = FONT_MUTED
    c3.fill = FILL_WARN
    c3.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    c3.protection = PROT_LOCKED
    ws.row_dimensions[3].height = 19
    return 4


def style_input(cell, num_format: str | None = None, align: Alignment | None = None) -> None:
    cell.fill = FILL_INPUT
    cell.font = FONT_INPUT
    cell.border = BORDER_INPUT
    cell.protection = PROT_UNLOCKED
    if num_format:
        cell.number_format = num_format
    if align:
        cell.alignment = align


def style_formula(
    cell,
    num_format: str | None = None,
    align: Alignment | None = None,
    *,
    bold: bool = False,
    total: bool = False,
) -> None:
    cell.fill = FILL_TOTAL if total else FILL_FORMULA
    cell.font = FONT_TOTAL if (bold or total) else FONT_FORMULA
    cell.border = BORDER_TOTAL if total else BORDER_CELL
    cell.protection = PROT_LOCKED
    if num_format:
        cell.number_format = num_format
    if align:
        cell.alignment = align


def style_label(cell, *, bold: bool = False, muted: bool = False, align: Alignment = ALIGN_LEFT) -> None:
    cell.font = FONT_MUTED if muted else (FONT_TOTAL if bold else FONT_BODY)
    cell.border = BORDER_CELL
    cell.alignment = align
    cell.protection = PROT_LOCKED


def style_table_header(ws: Worksheet, row: int, headers: list[str], start_col: int = 1) -> None:
    ws.row_dimensions[row].height = 24
    for idx, label in enumerate(headers):
        cell = ws.cell(row=row, column=start_col + idx, value=label)
        cell.font = FONT_TH
        cell.fill = FILL_TH
        cell.border = BORDER_HEADER
        cell.alignment = ALIGN_CENTER
        cell.protection = PROT_LOCKED


def style_section_bar(ws: Worksheet, row: int, start_col: int, end_col: int, title: str) -> None:
    ws.merge_cells(start_row=row, start_column=start_col, end_row=row, end_column=end_col)
    cell = ws.cell(row=row, column=start_col, value=title)
    cell.font = FONT_SECTION
    cell.fill = FILL_SECTION
    cell.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    cell.protection = PROT_LOCKED
    for c in range(start_col, end_col + 1):
        ws.cell(row=row, column=c).border = BORDER_HEADER
        ws.cell(row=row, column=c).fill = FILL_SECTION
    ws.row_dimensions[row].height = 22


def add_instructions_sheet(
    wb: Workbook,
    title: str,
    lines: list[str],
    disclaimer: str | None = None,
) -> Worksheet:
    ws = wb.create_sheet(title="Instructions")
    ws.views.sheetView[0].showGridLines = True
    ws.column_dimensions["A"].width = 6
    ws.column_dimensions["B"].width = 96

    ws.merge_cells("A1:B1")
    ws["A1"] = f"{title} — Quick Instructions"
    ws["A1"].font = FONT_TITLE
    ws["A1"].fill = FILL_TITLE
    ws["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[1].height = 30

    row = 3
    for i, line in enumerate(lines, start=1):
        num = ws.cell(row=row, column=1, value=f"{i}.")
        num.font = FONT_SECTION
        num.fill = FILL_SECTION
        num.alignment = ALIGN_CENTER
        num.border = BORDER_CELL

        txt = ws.cell(row=row, column=2, value=line)
        txt.font = FONT_BODY
        txt.alignment = ALIGN_LEFT
        txt.border = BORDER_CELL
        ws.row_dimensions[row].height = 24
        row += 1

    row += 1
    ws.cell(row=row, column=1, value="Tip").font = FONT_BADGE
    ws.cell(row=row, column=1).fill = FILL_WARN
    ws.cell(row=row, column=1).alignment = ALIGN_CENTER
    ws.cell(row=row, column=1).border = BORDER_CELL
    tip = ws.cell(
        row=row,
        column=2,
        value="Light yellow cells are inputs. Light grey cells contain locked live formulas — clear or overwrite the sample row to enter your own numbers.",
    )
    tip.font = FONT_MUTED
    tip.fill = FILL_WARN
    tip.alignment = ALIGN_LEFT
    tip.border = BORDER_CELL
    ws.row_dimensions[row].height = 24
    row += 2

    if disclaimer:
        ws.cell(row=row, column=1, value="Note").font = Font(name=FONT_FAMILY, size=9, bold=True, color=ALERT_RED_FG)
        ws.cell(row=row, column=1).fill = PatternFill("solid", fgColor=ALERT_RED_BG)
        ws.cell(row=row, column=1).alignment = ALIGN_CENTER
        ws.cell(row=row, column=1).border = BORDER_CELL

        d_cell = ws.cell(row=row, column=2, value=disclaimer)
        d_cell.font = Font(name=FONT_FAMILY, size=9, bold=True, color=ALERT_RED_FG)
        d_cell.fill = PatternFill("solid", fgColor=ALERT_RED_BG)
        d_cell.alignment = ALIGN_LEFT
        d_cell.border = BORDER_CELL
        ws.row_dimensions[row].height = 30

    ws.page_setup.orientation = ws.ORIENTATION_LANDSCAPE
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 1
    ws.protection.sheet = True
    return ws


def add_dropdown(
    ws: Worksheet,
    cell_range: str,
    formula1: str,
    *,
    prompt_title: str = "Select value",
    prompt: str = "Choose a valid option from the dropdown.",
) -> None:
    dv = DataValidation(type="list", formula1=formula1, allow_blank=True)
    dv.promptTitle = prompt_title
    dv.prompt = prompt
    dv.showInputMessage = True
    dv.showErrorMessage = True
    ws.add_data_validation(dv)
    dv.add(cell_range)


def add_negative_red_cf(ws: Worksheet, cell_range: str) -> None:
    red_fill = PatternFill(start_color=ALERT_RED_BG, end_color=ALERT_RED_BG, fill_type="solid")
    red_font = Font(color=ALERT_RED_FG, bold=True)
    ws.conditional_formatting.add(
        cell_range,
        CellIsRule(operator="lessThan", formula=["0"], stopIfTrue=True, fill=red_fill, font=red_font),
    )


def add_status_cf(
    ws: Worksheet,
    cell_range: str,
    match_text: str,
    *,
    bg: str = OK_GREEN_BG,
    fg: str = OK_GREEN_FG,
) -> None:
    fill = PatternFill(start_color=bg, end_color=bg, fill_type="solid")
    font = Font(color=fg, bold=True)
    ws.conditional_formatting.add(
        cell_range,
        CellIsRule(operator="equal", formula=[f'"{match_text}"'], fill=fill, font=font),
    )


def make_bar_chart(
    title: str,
    *,
    y_title: str = "Amount (₹)",
    width: float = 16.0,
    height: float = 8.5,
) -> BarChart:
    chart = BarChart()
    chart.type = "col"
    chart.style = 10
    chart.grouping = "clustered"
    chart.overlap = -15
    chart.title = title
    chart.y_axis.title = y_title
    chart.y_axis.majorGridlines = None
    chart.legend.position = "b"
    chart.width = width
    chart.height = height
    return chart


def make_line_chart(
    title: str,
    *,
    y_title: str = "Value",
    width: float = 16.0,
    height: float = 8.5,
) -> LineChart:
    chart = LineChart()
    chart.style = 10
    chart.title = title
    chart.y_axis.title = y_title
    chart.legend.position = "b"
    chart.width = width
    chart.height = height
    return chart


def in_date(y: int, m: int, d: int) -> date:
    return date(y, m, d)
