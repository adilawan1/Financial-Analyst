"""
FastAPI application – Financial Analyst AI backend.

Endpoints:
  POST /api/chat           – upload files + send message, receive AI analysis
  GET  /api/download-pdf/{pdf_id} – stream the generated PDF
  GET  /api/health         – liveness probe
"""

import json
import logging
import os
from typing import List, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

from app.config import settings
from app.services.langchain_service import analyze_financial_data
from app.services.pdf_service import generate_pdf, get_pdf_path
from app.services.router_service import extract_chart_data, process_excel_files
from app.utils.helpers import cleanup_files, generate_id, safe_filename

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title=settings.app_title, version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────── routes ───────────────────────────────────────

@app.get("/api/health")
async def health():
    return {"status": "ok", "provider": settings.llm_provider, "model": settings.llm_model}


@app.post("/api/chat")
async def chat(
    message: str = Form(...),
    chat_history: str = Form(default="[]"),
    iteration_count: int = Form(default=0),
    files: Optional[List[UploadFile]] = File(default=None),
):
    """
    Accept a user message + optional Excel files + serialized chat history.
    Returns the AI response and optionally a pdf_id.
    """
    # ── Validate + save uploaded files ───────────────────────────────────────
    saved_paths: List[str] = []
    try:
        if files:
            for upload in files:
                if not upload.filename:
                    continue
                ext = os.path.splitext(upload.filename)[1].lower()
                if ext not in (".xlsx", ".xls", ".xlsm", ".xlsb"):
                    raise HTTPException(400, f"Unsupported file type: {upload.filename}")

                size = 0
                dest = os.path.join(
                    settings.upload_dir,
                    f"{generate_id()}_{safe_filename(upload.filename)}",
                )
                with open(dest, "wb") as fh:
                    while chunk := await upload.read(1024 * 1024):
                        size += len(chunk)
                        if size > settings.max_upload_size_mb * 1024 * 1024:
                            raise HTTPException(413, "File exceeds maximum allowed size.")
                        fh.write(chunk)
                saved_paths.append(dest)

        # ── Parse chat history ────────────────────────────────────────────────
        try:
            history: List[dict] = json.loads(chat_history)
        except json.JSONDecodeError:
            history = []

        # ── Build Excel context ───────────────────────────────────────────────
        excel_context = ""
        chart_data: dict = {}
        if saved_paths:
            excel_context = process_excel_files(saved_paths)
            chart_data = extract_chart_data(saved_paths)

        # ── LLM analysis ─────────────────────────────────────────────────────
        response_text, should_pdf = await analyze_financial_data(
            user_message=message,
            excel_context=excel_context,
            chat_history=history,
            iteration_count=iteration_count,
        )

        # ── Optional PDF generation ───────────────────────────────────────────
        pdf_id: Optional[str] = None
        pdf_error: Optional[str] = None
        if should_pdf:
            try:
                pdf_id = generate_pdf(response_text)
            except Exception as exc:
                logger.warning("PDF generation failed: %s", exc)
                pdf_error = str(exc)

        final_response = response_text
        if should_pdf and not pdf_id:
            final_response += (
                "\n\n---\n> **PDF export failed:** "
                + (pdf_error or "Unknown error — check backend logs.")
                + "\n> Use the **Export PDF** button below to retry."
            )

        return JSONResponse({
            "response": final_response,
            "pdf_id": pdf_id,
            "chart_data": chart_data,
        })

    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Unhandled error in /api/chat")
        raise HTTPException(500, f"Analysis failed: {exc}") from exc
    finally:
        cleanup_files(saved_paths)


@app.post("/api/export-pdf")
async def export_pdf(
    analysis_text: str = Form(...),
    report_title: str = Form(default="Financial Analysis Report"),
):
    """Manually trigger PDF generation from already-generated analysis text."""
    try:
        pdf_id = generate_pdf(analysis_text, report_title=report_title)
        return JSONResponse({"pdf_id": pdf_id})
    except Exception as exc:
        logger.exception("PDF export failed")
        raise HTTPException(500, f"PDF export failed: {exc}") from exc


@app.get("/api/download-pdf/{pdf_id}")
async def download_pdf(pdf_id: str):
    """Stream a previously generated PDF to the client."""
    # Basic path-traversal guard
    if "/" in pdf_id or "\\" in pdf_id or ".." in pdf_id:
        raise HTTPException(400, "Invalid pdf_id")

    path = get_pdf_path(pdf_id)
    if not path:
        raise HTTPException(404, "PDF not found or has expired.")

    return FileResponse(
        path,
        media_type="application/pdf",
        filename="financial_analysis_report.pdf",
        headers={"Content-Disposition": 'attachment; filename="financial_analysis_report.pdf"'},
    )
