"""
REST API route for the AI Chat Assistant, backed by the LangGraph agent.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app import schemas, models
from app.agent.graph import run_agent

router = APIRouter(prefix="/api/chat", tags=["AI Chat"])


@router.post("", response_model=schemas.ChatResponse)
def chat(payload: schemas.ChatRequest, db: Session = Depends(get_db)):
    result = run_agent(message=payload.message, session_id=payload.session_id, db=db)

    db.add(models.ChatMessage(session_id=payload.session_id, role="user", content=payload.message))
    db.add(models.ChatMessage(
        session_id=payload.session_id,
        role="assistant",
        content=result.get("reply", ""),
        extracted_data=result.get("tool_result"),
    ))
    db.commit()

    return schemas.ChatResponse(
        reply=result.get("reply", ""),
        extracted=result.get("tool_result"),
        tool_used=result.get("tool_used"),
        form_autofill=result.get("form_autofill"),
    )
