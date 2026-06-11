# Financial Analyst AI

An institutional-grade financial analysis application that accepts Excel workbooks and produces AI-powered analysis with executive PDF reports. Built with a FastAPI Python backend and a Next.js 15 frontend.

---

## Architecture Overview

```
financial-analyst-bot/
├── backend/          # FastAPI + Python (LangChain, xhtml2pdf, pandas)
└── frontend/         # Next.js 15 App Router (Tailwind, Framer Motion, Recharts)
```

**Request flow:**

```
Browser → Next.js (/:3000) → rewrite /api/* → FastAPI (:8000)
                                                    ↓
                                          Excel → pandas → LLM context
                                                    ↓
                                          LangChain → Groq / OpenAI / custom
                                                    ↓
                                          Markdown → xhtml2pdf → PDF file
```

---

## Prerequisites

| Tool | Minimum version | Check |
|------|----------------|-------|
| Python | 3.11 | `python --version` |
| Node.js | 18 | `node --version` |
| npm | 9 | `npm --version` |

---

## Backend Setup

### 1. Create and activate a virtual environment

```powershell
# Windows PowerShell
cd "financial-analyst-bot\backend"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

```bash
# macOS / Linux
cd financial-analyst-bot/backend
python -m venv .venv
source .venv/bin/activate
```

### 2. Install dependencies

```powershell
pip install -r requirements.txt
```

### 3. Configure environment variables

```powershell
# Windows
Copy-Item .env.example .env
notepad .env
```

```bash
# macOS / Linux
cp .env.example .env
nano .env
```

Fill in **one** of the following provider blocks inside `.env`:

```env
# ── Option A: Groq (default, free tier) ──────────────────────────────
LLM_PROVIDER=groq
LLM_MODEL=llama-3.3-70b-versatile
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# ── Option B: 3rd-party OpenAI-compatible endpoint ───────────────────
LLM_PROVIDER=openai_compatible
LLM_MODEL=your-model-name
CUSTOM_API_BASE=https://your-provider.example.com/v1
CUSTOM_API_KEY=your-api-key

# ── Option C: OpenAI ─────────────────────────────────────────────────
LLM_PROVIDER=openai
LLM_MODEL=gpt-4o
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# ── Option D: Anthropic ──────────────────────────────────────────────
LLM_PROVIDER=anthropic
LLM_MODEL=claude-opus-4-8
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxx
```

### 4. Start the backend server

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API is now available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

---

## Frontend Setup

Open a **separate terminal**.

### 1. Install dependencies

```powershell
cd "financial-analyst-bot\frontend"
npm install
```

### 2. Configure environment variables

```powershell
# Windows
Copy-Item .env.local.example .env.local

# macOS / Linux
cp .env.local.example .env.local
```

`.env.local` contains one line — update it only if your backend runs on a different port:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Start the development server

```powershell
npm run dev
```

The app is now available at `http://localhost:3000`.

---

## Running Both Services (quick reference)

| Terminal | Directory | Command |
|----------|-----------|---------|
| 1 — Backend | `backend/` | `.\.venv\Scripts\Activate.ps1` then `uvicorn app.main:app --reload` |
| 2 — Frontend | `frontend/` | `npm run dev` |

---

## Usage

1. Open `http://localhost:3000` in your browser.
2. **Upload** one or more Excel files (`.xlsx`, `.xls`, `.xlsm`) using the drag-and-drop zone on the left panel.
3. **Type** a prompt in the chat, for example:
   - *"Analyse revenue trends and calculate key ratios"*
   - *"Identify risks and opportunities in this data"*
   - *"Generate an executive PDF report"*
4. The AI responds with a structured Markdown analysis. An **Export PDF** button appears on every substantive response — click it to download a formatted A4 report.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Liveness probe — returns provider and model info |
| `POST` | `/api/chat` | Send message + optional Excel files, receive analysis |
| `POST` | `/api/export-pdf` | Generate PDF from an existing analysis text |
| `GET` | `/api/download-pdf/{pdf_id}` | Download a previously generated PDF |

### POST `/api/chat` — form fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `message` | string | Yes | User prompt |
| `files` | file(s) | No | One or more `.xlsx` / `.xls` files |
| `chat_history` | JSON string | No | Previous messages `[{role, content}]` |
| `iteration_count` | integer | No | Current LLM call count (rate-limit guard) |

---

## Configuration Reference

All backend settings live in `backend/.env` and map to `app/config.py`.

| Variable | Default | Description |
|----------|---------|-------------|
| `LLM_PROVIDER` | `groq` | `groq` · `openai` · `anthropic` · `openai_compatible` |
| `LLM_MODEL` | `llama-3.3-70b-versatile` | Model ID for the selected provider |
| `LLM_TEMPERATURE` | `0.1` | Sampling temperature (lower = more deterministic) |
| `LLM_MAX_TOKENS` | `4096` | Max tokens per LLM response |
| `MAX_RETRIES` | `3` | Retry attempts on rate-limit errors |
| `RETRY_DELAY_BASE` | `2.0` | Base seconds for exponential backoff |
| `MAX_LLM_ITERATIONS` | `2` | Hard ceiling on LLM calls per request |
| `SMALL_SHEET_ROW_THRESHOLD` | `100` | Rows per sheet below which full data is injected into the prompt |
| `PDF_STORAGE_DIR` | `./data/pdfs` | Directory for generated PDF files |
| `UPLOAD_DIR` | `./data/uploads` | Temporary directory for uploaded Excel files |
| `MAX_UPLOAD_SIZE_MB` | `50` | Maximum Excel file size |

---

## Production Build

### Frontend

```powershell
cd frontend
npm run build
npm start              # serves the optimised build on :3000
```

### Backend (with Gunicorn on Linux)

```bash
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Docker (backend only)

```powershell
cd backend
docker build -t financial-analyst-backend .
docker run -p 8000:8000 --env-file .env financial-analyst-backend
```

---

## VS Code — Select the Python Interpreter

If the editor shows "package not installed" warnings for the backend:

1. Press `Ctrl+Shift+P`
2. Type **Python: Select Interpreter**
3. Choose `backend\.venv\Scripts\python.exe`

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `CORS error` in browser | Backend not running or wrong port | Confirm `uvicorn` is running on `:8000` |
| `Rate limit` error in chat | Groq free-tier TPM exceeded | Wait 60 s and retry; or switch to a paid tier |
| PDF download returns 404 | `PDF_STORAGE_DIR` missing or PDF expired | Ensure `backend/data/pdfs/` exists; re-generate the PDF |
| Font not loading | `@import` order in CSS | Already fixed — ensure `globals.css` has `@import` before `@tailwind` |
| `LLM_PROVIDER` not recognised | Typo in `.env` | Valid values: `groq`, `openai`, `anthropic`, `openai_compatible` |
| Excel sheet shows no data | All rows/columns empty after dropna | Check the sheet for merged cells or unusual formatting |
