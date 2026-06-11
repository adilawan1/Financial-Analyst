"""
Model-agnostic LangChain orchestration layer.

Provider selection is driven entirely by environment variables (config.py).
Switching providers requires only a .env change – no code modifications.

Supported providers:
  groq              → langchain-groq
  openai            → langchain-openai
  anthropic         → langchain-anthropic
  openai_compatible → langchain-openai with custom base_url  (3rd-party platforms)
"""

import logging
from typing import List, Tuple

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from tenacity import (
    before_sleep_log,
    retry,
    retry_if_exception,
    stop_after_attempt,
    wait_exponential,
)

from app.config import settings

logger = logging.getLogger(__name__)

# ─────────────────────────────── system prompt ────────────────────────────────

_SYSTEM_PROMPT = """You are a Senior Corporate Financial Analyst with deep expertise in:
- Financial statement analysis (P&L, Balance Sheet, Cash Flow Statement)
- Ratio analysis: liquidity, profitability, efficiency, leverage, and valuation multiples
- Trend analysis, YoY / QoQ variance decomposition, and forecasting
- Risk assessment, scenario modelling, and sensitivity analysis
- Executive-level reporting for boards and C-suite audiences

ANALYTICAL APPROACH
1. Lead with the most material finding (quantified).
2. Back every claim with specific numbers, percentages, or ratios.
3. Identify both risks and opportunities; always recommend actions.
4. Close with a concise **Executive Summary** section.

FORMATTING RULES – MANDATORY
- Use `##` for top-level sections, `###` for sub-sections.
- Present ALL tabular data as Markdown tables:
  | Metric | FY2023 | FY2024 | Change |
  |--------|--------|--------|--------|
- Use **bold** for key figures. Use `$M`, `%`, `x` units consistently.
- Bullet lists for qualitative insights; tables for quantitative data.
- Never use raw HTML; pure Markdown only.
"""

# ─────────────────────────────── LLM factory ──────────────────────────────────

def _build_llm():
    """Instantiate the appropriate LangChain chat model based on config."""
    provider = settings.llm_provider.lower()
    common = dict(
        temperature=settings.llm_temperature,
        max_tokens=settings.llm_max_tokens,
    )

    if provider == "groq":
        from langchain_groq import ChatGroq
        return ChatGroq(model=settings.llm_model, api_key=settings.groq_api_key, **common)

    if provider == "openai":
        from langchain_openai import ChatOpenAI
        return ChatOpenAI(model=settings.llm_model, api_key=settings.openai_api_key, **common)

    if provider == "anthropic":
        from langchain_anthropic import ChatAnthropic
        return ChatAnthropic(model=settings.llm_model, api_key=settings.anthropic_api_key, **common)

    if provider == "openai_compatible":
        from langchain_openai import ChatOpenAI
        return ChatOpenAI(
            model=settings.llm_model,
            api_key=settings.custom_api_key,
            base_url=settings.custom_api_base,
            **common,
        )

    raise ValueError(
        f"Unsupported LLM_PROVIDER='{provider}'. "
        "Valid choices: groq, openai, anthropic, openai_compatible"
    )


# ─────────────────────────────── retry predicate ──────────────────────────────

def _is_rate_limit(exc: BaseException) -> bool:
    markers = ("rate limit", "429", "too many requests", "ratelimit", "tokens per minute")
    return any(m in str(exc).lower() for m in markers)


@retry(
    stop=stop_after_attempt(settings.max_retries),
    wait=wait_exponential(multiplier=settings.retry_delay_base, min=2, max=60),
    retry=retry_if_exception(_is_rate_limit),
    before_sleep=before_sleep_log(logger, logging.WARNING),
    reraise=True,
)
async def _invoke(llm, messages: list):
    return await llm.ainvoke(messages)


# ─────────────────────────────── public API ───────────────────────────────────

async def analyze_financial_data(
    user_message: str,
    excel_context: str,
    chat_history: List[dict],
    iteration_count: int = 0,
) -> Tuple[str, bool]:
    """
    Run LLM analysis.  Returns (response_text, should_generate_pdf).

    Hard ceiling: if iteration_count >= max_llm_iterations, return a
    canned message instead of calling the LLM again to avoid rate-limit spam.
    """
    if iteration_count >= settings.max_llm_iterations:
        return (
            "**Analysis limit reached.** To protect API rate limits the maximum "
            f"number of AI calls per session ({settings.max_llm_iterations}) has "
            "been hit. Please click **Export PDF** to download the full formatted "
            "report, or start a new session.",
            False,
        )

    llm = _build_llm()

    # Build message list (system + windowed history + current turn)
    messages: list = [SystemMessage(content=_SYSTEM_PROMPT)]

    for msg in chat_history[-8:]:   # keep last 8 for context economy
        role = msg.get("role", "")
        content = msg.get("content", "")
        if role == "user":
            messages.append(HumanMessage(content=content))
        elif role == "assistant":
            messages.append(AIMessage(content=content))

    # Compose current turn
    if excel_context.strip():
        current_content = (
            f"**Uploaded Financial Data:**\n\n{excel_context}\n\n"
            f"---\n\n**Your request:**\n{user_message}\n\n"
            "Please provide a comprehensive financial analysis."
        )
    else:
        current_content = user_message

    messages.append(HumanMessage(content=current_content))

    try:
        response = await _invoke(llm, messages)
    except Exception as exc:
        error_lower = str(exc).lower()
        if "quota" in error_lower or "billing" in error_lower:
            raise RuntimeError(f"API quota exceeded: {exc}") from exc
        raise

    text: str = response.content if hasattr(response, "content") else str(response)

    # Detect PDF intent from the user message
    pdf_keywords = ("pdf", "report", "export", "download", "generate report", "formal report")
    should_pdf = any(kw in user_message.lower() for kw in pdf_keywords)

    return text, should_pdf
