"""
Excel ingestion router.

Small sheets  (<= threshold rows each): inject full Markdown tables.
Large sheets  (> threshold rows):       inject structural summary only.
Handles multiple files; returns one combined context string for the LLM.
"""

import logging
from pathlib import Path
from typing import Dict, List

import numpy as np
import pandas as pd
from tabulate import tabulate

from app.config import settings

logger = logging.getLogger(__name__)


# ─────────────────────────────── helpers ──────────────────────────────────────

def _df_to_md(df: pd.DataFrame, max_rows: int = 60) -> str:
    if df.empty:
        return "*No data*"
    return tabulate(df.head(max_rows), headers="keys", tablefmt="pipe", showindex=False)


def _safe_describe(df: pd.DataFrame) -> pd.DataFrame:
    numeric = df.select_dtypes(include=[np.number])
    if numeric.empty:
        return pd.DataFrame()
    return numeric.describe().round(2)


def _column_summary(df: pd.DataFrame) -> str:
    lines: List[str] = []
    for col in df.columns:
        series = df[col]
        non_null = int(series.count())
        total = len(df)
        null_pct = round((series.isna().sum() / total) * 100, 1)

        if pd.api.types.is_numeric_dtype(series):
            lines.append(
                f"  - **{col}** (numeric) — "
                f"min={series.min():.2f}, max={series.max():.2f}, "
                f"mean={series.mean():.2f}, "
                f"non-null={non_null}/{total} ({100 - null_pct:.0f}%)"
            )
        elif pd.api.types.is_datetime64_any_dtype(series):
            lines.append(
                f"  - **{col}** (datetime) — "
                f"range: {series.min()} → {series.max()}, "
                f"non-null={non_null}/{total}"
            )
        else:
            uniq = series.nunique()
            sample = series.dropna().astype(str).head(3).tolist()
            lines.append(
                f"  - **{col}** (text/categorical) — "
                f"{uniq} unique values, sample: {sample}, "
                f"non-null={non_null}/{total}"
            )
    return "\n".join(lines)


# ─────────────────────────────── public API ───────────────────────────────────

def process_excel_files(file_paths: List[str]) -> str:
    """
    Process one or more Excel files and return a single LLM-ready context string.
    """
    contexts: List[str] = []
    for path in file_paths:
        try:
            contexts.append(_process_file(path))
        except Exception as exc:
            logger.error("Failed to process %s: %s", path, exc)
            contexts.append(f"**Error processing {Path(path).name}:** {exc}")

    if not contexts:
        return ""
    if len(contexts) == 1:
        return contexts[0]

    parts = [f"---\n### Uploaded File {i + 1}\n{ctx}" for i, ctx in enumerate(contexts)]
    return "\n\n".join(parts)


def extract_chart_data(file_paths: List[str]) -> dict:
    """
    Extract lightweight numeric series for the frontend charts.
    Returns {labels, datasets} style dict.
    """
    result: dict = {"labels": [], "series": []}
    for path in file_paths:
        try:
            xl = pd.ExcelFile(path, engine="openpyxl")
            df = pd.read_excel(path, sheet_name=xl.sheet_names[0], engine="openpyxl")
            df = df.dropna(how="all").dropna(axis=1, how="all")
            numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
            if not numeric_cols:
                continue
            # Use first string/date column as labels; first 6 numeric as series
            label_col = next(
                (c for c in df.columns if not pd.api.types.is_numeric_dtype(df[c])),
                None,
            )
            if label_col:
                result["labels"] = df[label_col].astype(str).head(12).tolist()
            for col in numeric_cols[:6]:
                result["series"].append(
                    {"name": col, "data": df[col].head(12).fillna(0).tolist()}
                )
        except Exception as exc:
            logger.warning("chart extraction failed for %s: %s", path, exc)

    return result


# ─────────────────────────────── internals ────────────────────────────────────

def _process_file(file_path: str) -> str:
    filename = Path(file_path).name
    xl = pd.ExcelFile(file_path, engine="openpyxl")

    sheets: Dict[str, pd.DataFrame] = {}
    for name in xl.sheet_names:
        try:
            df = pd.read_excel(file_path, sheet_name=name, engine="openpyxl")
            df = df.dropna(how="all").dropna(axis=1, how="all")
            if not df.empty:
                sheets[name] = df
        except Exception as exc:
            logger.warning("Sheet '%s' skipped: %s", name, exc)

    if not sheets:
        return f"**{filename}**: No readable data found."

    total_rows = sum(len(df) for df in sheets.values())
    threshold = settings.small_sheet_row_threshold

    lines: List[str] = [
        f"## Workbook: {filename}",
        f"- Sheets: {', '.join(sheets.keys())}",
        f"- Total rows: {total_rows:,}",
        "",
    ]

    for sheet_name, df in sheets.items():
        lines.append(f"### Sheet: `{sheet_name}` ({len(df):,} rows × {len(df.columns)} cols)")

        if len(df) <= threshold:
            # ── SMALL PATH: full markdown injection ──────────────────────────
            lines.append(_df_to_md(df))
            desc = _safe_describe(df)
            if not desc.empty:
                lines.append("\n**Statistical summary:**")
                lines.append(_df_to_md(desc.reset_index()))
        else:
            # ── LARGE PATH: structural summary ───────────────────────────────
            lines.append("*(Large sheet – structural summary only)*")
            lines.append("\n**Column profiles:**")
            lines.append(_column_summary(df))

            desc = _safe_describe(df)
            if not desc.empty:
                lines.append("\n**Numeric statistics:**")
                lines.append(_df_to_md(desc.reset_index()))

            lines.append("\n**First 5 rows (sample):**")
            lines.append(_df_to_md(df.head(5)))

        lines.append("")

    return "\n".join(lines)
