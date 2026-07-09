"""
LangGraph agent tools for the HCP CRM.

Each tool is implemented as an independent, testable function that the
LangGraph workflow can select and execute based on detected intent.
"""
from __future__ import annotations
from typing import Any, Dict, List
from datetime import date as date_cls, time as time_cls, datetime
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app import models
from app.groq_client import chat_completion, safe_json_parse
from app.core.config import settings
from app.agent import prompts


# ---------------------------------------------------------------------------
# 1. LogInteractionTool
# ---------------------------------------------------------------------------
def log_interaction_tool(message: str, db: Session) -> Dict[str, Any]:
    """
    Extract structured interaction data from free text using the LLM,
    generate a summary, and persist a new Interaction row.
    """
    extraction_raw = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.ENTITY_EXTRACTION_PROMPT.format(message=message),
        model=settings.GROQ_DEFAULT_MODEL,
        json_mode=True,
    )
    extracted = safe_json_parse(extraction_raw)

    details_text = "\n".join(f"{k}: {v}" for k, v in extracted.items() if v)
    summary = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.SUMMARIZATION_PROMPT.format(details=details_text or message),
        model=settings.GROQ_DEFAULT_MODEL,
        temperature=0.3,
    ).strip()

    topics = extracted.get("topics")
    products = extracted.get("products") or []
    if products and not topics:
        topics = ", ".join(products)
    elif products:
        topics = f"{topics} | Products: {', '.join(products)}"

    interaction = models.Interaction(
        hcp_name=extracted.get("hcp_name") or "Unknown HCP",
        interaction_type=extracted.get("interaction_type") or "Meeting",
        interaction_date=date_cls.today(),
        interaction_time=datetime.now().time().replace(microsecond=0),
        topics=topics,
        materials_shared=extracted.get("materials_shared"),
        samples_distributed=extracted.get("samples_distributed"),
        sentiment=extracted.get("sentiment"),
        outcomes=extracted.get("outcomes"),
        followups=extracted.get("followups"),
        summary=summary,
        source="ai_chat",
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)

    form_autofill = {
        "hcp_name": interaction.hcp_name,
        "interaction_type": interaction.interaction_type,
        "topics": interaction.topics,
        "sentiment": interaction.sentiment,
        "outcomes": interaction.outcomes,
        "followups": interaction.followups,
        "summary": interaction.summary,
        "materials_shared": interaction.materials_shared,
        "samples_distributed": interaction.samples_distributed,
    }

    return {
        "interaction_id": interaction.id,
        "extracted": extracted,
        "summary": summary,
        "form_autofill": form_autofill,
    }


# ---------------------------------------------------------------------------
# 2. EditInteractionTool
# ---------------------------------------------------------------------------
def edit_interaction_tool(message: str, db: Session, interaction_id: str | None = None) -> Dict[str, Any]:
    """
    Update an existing interaction. If interaction_id is not provided, tries
    to resolve the most recent interaction for the HCP name mentioned.
    """
    extraction_raw = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.ENTITY_EXTRACTION_PROMPT.format(message=message),
        model=settings.GROQ_DEFAULT_MODEL,
        json_mode=True,
    )
    extracted = safe_json_parse(extraction_raw)

    query = db.query(models.Interaction)
    if interaction_id:
        interaction = query.filter(models.Interaction.id == interaction_id).first()
    elif extracted.get("hcp_name"):
        interaction = (
            query.filter(models.Interaction.hcp_name.ilike(f"%{extracted['hcp_name']}%"))
            .order_by(models.Interaction.created_at.desc())
            .first()
        )
    else:
        interaction = query.order_by(models.Interaction.created_at.desc()).first()

    if not interaction:
        return {"error": "No matching interaction found to edit.", "extracted": extracted}

    updatable_fields = [
        "interaction_type", "topics", "materials_shared", "samples_distributed",
        "sentiment", "outcomes", "followups",
    ]
    for field in updatable_fields:
        value = extracted.get(field)
        if value:
            setattr(interaction, field, value)

    db.commit()
    db.refresh(interaction)

    return {
        "interaction_id": interaction.id,
        "updated_fields": {f: getattr(interaction, f) for f in updatable_fields},
    }


# ---------------------------------------------------------------------------
# 3. SearchInteractionTool
# ---------------------------------------------------------------------------
def search_interaction_tool(message: str, db: Session, limit: int = 10) -> Dict[str, Any]:
    """Search previous interactions by HCP name / keyword contained in the message."""
    extraction_raw = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.ENTITY_EXTRACTION_PROMPT.format(message=message),
        model=settings.GROQ_DEFAULT_MODEL,
        json_mode=True,
    )
    extracted = safe_json_parse(extraction_raw)
    keyword = extracted.get("hcp_name") or message

    results: List[models.Interaction] = (
        db.query(models.Interaction)
        .filter(
            or_(
                models.Interaction.hcp_name.ilike(f"%{keyword}%"),
                models.Interaction.topics.ilike(f"%{keyword}%"),
            )
        )
        .order_by(models.Interaction.created_at.desc())
        .limit(limit)
        .all()
    )

    return {
        "count": len(results),
        "results": [
            {
                "id": r.id,
                "hcp_name": r.hcp_name,
                "interaction_type": r.interaction_type,
                "date": str(r.interaction_date),
                "summary": r.summary,
                "sentiment": r.sentiment,
            }
            for r in results
        ],
    }


# ---------------------------------------------------------------------------
# 4. SummarizeInteractionsTool
# ---------------------------------------------------------------------------
def summarize_interactions_tool(message: str, db: Session, limit: int = 15) -> Dict[str, Any]:
    """Summarize the most recent interactions (optionally filtered by HCP name)."""
    extraction_raw = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.ENTITY_EXTRACTION_PROMPT.format(message=message),
        model=settings.GROQ_DEFAULT_MODEL,
        json_mode=True,
    )
    extracted = safe_json_parse(extraction_raw)
    hcp_name = extracted.get("hcp_name")

    query = db.query(models.Interaction)
    if hcp_name:
        query = query.filter(models.Interaction.hcp_name.ilike(f"%{hcp_name}%"))
    records = query.order_by(models.Interaction.created_at.desc()).limit(limit).all()

    if not records:
        return {"summary": "No past interactions found for this query.", "count": 0}

    history_text = "\n".join(
        f"- [{r.interaction_date}] {r.hcp_name} ({r.interaction_type}): {r.summary or r.topics or ''}"
        for r in records
    )
    summary = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.SUMMARIZATION_PROMPT.format(details=history_text),
        model=settings.GROQ_ADVANCED_MODEL,
        temperature=0.3,
    ).strip()

    return {"summary": summary, "count": len(records)}


# ---------------------------------------------------------------------------
# 5. SuggestFollowupTool
# ---------------------------------------------------------------------------
def suggest_followup_tool(message: str, db: Session, limit: int = 10) -> Dict[str, Any]:
    """Generate intelligent follow-up recommendations based on an HCP's interaction history."""
    extraction_raw = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.ENTITY_EXTRACTION_PROMPT.format(message=message),
        model=settings.GROQ_DEFAULT_MODEL,
        json_mode=True,
    )
    extracted = safe_json_parse(extraction_raw)
    hcp_name = extracted.get("hcp_name")

    query = db.query(models.Interaction)
    if hcp_name:
        query = query.filter(models.Interaction.hcp_name.ilike(f"%{hcp_name}%"))
    records = query.order_by(models.Interaction.created_at.desc()).limit(limit).all()

    if not records:
        return {"recommendations": "No history found for this HCP yet.", "count": 0}

    history_text = "\n".join(
        f"- [{r.interaction_date}] {r.interaction_type}, sentiment={r.sentiment}, "
        f"topics={r.topics}, outcomes={r.outcomes}"
        for r in records
    )
    recommendations = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.FOLLOWUP_PROMPT.format(history=history_text),
        model=settings.GROQ_ADVANCED_MODEL,
        temperature=0.4,
    ).strip()

    return {"recommendations": recommendations, "count": len(records)}
