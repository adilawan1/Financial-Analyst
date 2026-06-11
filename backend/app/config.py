import os
from typing import List, Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # ── LLM Provider ──────────────────────────────────────────────────────────
    llm_provider: str = "groq"           # groq | openai | anthropic | openai_compatible
    llm_model: str = "llama-3.3-70b-versatile"
    llm_temperature: float = 0.1
    llm_max_tokens: int = 4096

    # Groq
    groq_api_key: Optional[str] = None

    # OpenAI
    openai_api_key: Optional[str] = None

    # Anthropic
    anthropic_api_key: Optional[str] = None

    # Generic OpenAI-compatible (3rd-party platforms)
    custom_api_base: Optional[str] = None
    custom_api_key: Optional[str] = None

    # ── Rate Limiting ─────────────────────────────────────────────────────────
    max_retries: int = 3
    retry_delay_base: float = 2.0        # base seconds for exponential backoff
    max_llm_iterations: int = 2          # hard ceiling: LLM calls per request

    # ── Storage ───────────────────────────────────────────────────────────────
    pdf_storage_dir: str = "./data/pdfs"
    upload_dir: str = "./data/uploads"

    # ── App ───────────────────────────────────────────────────────────────────
    app_title: str = "Financial Analyst AI"
    cors_origins: List[str] = ["http://localhost:3000", "http://localhost:3001"]
    max_upload_size_mb: int = 50
    small_sheet_row_threshold: int = 100   # rows per sheet; below → full injection

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()

os.makedirs(settings.pdf_storage_dir, exist_ok=True)
os.makedirs(settings.upload_dir, exist_ok=True)
