"""
PDF generation pipeline — xhtml2pdf backend (pure Python, no system deps).

  Markdown  →  HTML (python-markdown)  →  Jinja2 template  →  xhtml2pdf

PDFs are stored in settings.pdf_storage_dir under a UUID filename and can be
retrieved via GET /api/download-pdf/{pdf_id}.
"""

import logging
import os
import re
from datetime import datetime
from io import BytesIO
from pathlib import Path

import markdown
from jinja2 import Environment, FileSystemLoader
from xhtml2pdf import pisa

from app.config import settings
from app.utils.helpers import generate_id

logger = logging.getLogger(__name__)

_TEMPLATE_DIR = Path(__file__).parent / "templates"
_jinja_env = Environment(loader=FileSystemLoader(str(_TEMPLATE_DIR)))


# ─────────────────────────────── public API ───────────────────────────────────

def generate_pdf(analysis_markdown: str, report_title: str = "Financial Analysis Report") -> str:
    """
    Convert a markdown analysis string to a PDF file.
    Returns the pdf_id (UUID) used with /api/download-pdf/{pdf_id}.
    Raises RuntimeError on failure so the caller can surface it to the user.
    """
    pdf_id = generate_id()
    out_path = os.path.join(settings.pdf_storage_dir, f"{pdf_id}.pdf")

    # 1. Highlight Executive Summary block
    processed_md = _highlight_exec_summary(analysis_markdown)

    # 2. Markdown → HTML body
    body_html = markdown.markdown(
        processed_md,
        extensions=["tables", "fenced_code", "nl2br", "sane_lists"],
    )

    # 3. Render full page via Jinja2 template
    template = _jinja_env.get_template("report.html")
    full_html = template.render(
        report_title=report_title,
        generated_date=datetime.now().strftime("%B %d, %Y"),
        body_html=body_html,
    )

    # 4. HTML → PDF via xhtml2pdf
    with open(out_path, "wb") as pdf_file:
        status = pisa.CreatePDF(
            src=full_html,
            dest=pdf_file,
            encoding="utf-8",
        )

    if status.err:
        # xhtml2pdf logs warnings but still writes a file; only treat fatal errors
        if not os.path.exists(out_path) or os.path.getsize(out_path) == 0:
            raise RuntimeError(
                f"PDF generation failed (xhtml2pdf errors: {status.err}). "
                "Check backend logs for details."
            )
        logger.warning("xhtml2pdf completed with %d non-fatal warning(s)", status.err)

    logger.info("PDF generated → %s  (%d bytes)", out_path, os.path.getsize(out_path))
    return pdf_id


def get_pdf_path(pdf_id: str) -> str | None:
    """Return the absolute path of a stored PDF, or None if not found."""
    path = os.path.join(settings.pdf_storage_dir, f"{pdf_id}.pdf")
    return path if os.path.exists(path) else None


# ─────────────────────────────── internals ────────────────────────────────────

def _highlight_exec_summary(text: str) -> str:
    """
    Wrap the Executive Summary section in a styled <div> before converting
    to HTML, so it renders with the highlighted box in the PDF.
    """
    pattern = re.compile(
        r"(##\s*Executive\s+Summary\s*\n)(.*?)(?=\n##\s|\Z)",
        re.IGNORECASE | re.DOTALL,
    )

    def _replace(m: re.Match) -> str:
        heading = m.group(1)
        body = m.group(2).strip()
        inner = markdown.markdown(body, extensions=["tables", "sane_lists"])
        return (
            f"{heading}"
            f'<div class="exec-summary">'
            f'<p class="exec-label">EXECUTIVE SUMMARY</p>'
            f"{inner}"
            f"</div>\n\n"
        )

    return pattern.sub(_replace, text)
