"""Registry of all spreadsheet template configs."""

from scripts.templates.configs import (
    emi_loan_amortization,
    gst_invoice,
    habit_tracker_31_day,
    monthly_budget,
    study_timetable,
)

# Stage 1: first 5 templates
STAGE_1_MODULES = [
    monthly_budget,
    gst_invoice,
    emi_loan_amortization,
    habit_tracker_31_day,
    study_timetable,
]

ALL_MODULES = STAGE_1_MODULES
