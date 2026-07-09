"""
REST API route to accept an uploaded voice note, transcribe it with Groq's
Whisper endpoint, summarize the transcript, and extract structured fields
for form auto-fill.
"""
import os
import uuid
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.config import settings
from app.groq_client import get_groq_client, chat_completion, safe_json_parse
from app.agent import prompts
from app import schemas

router = APIRouter(prefix="/api/voice-summary", tags=["Voice Note"])

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".ogg", ".webm"}


@router.post("", response_model=schemas.VoiceSummaryResponse)
async def voice_summary(file: UploadFile = File(...), db: Session = Depends(get_db)):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported audio format: {ext}")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    saved_name = f"{uuid.uuid4()}{ext}"
    saved_path = os.path.join(settings.UPLOAD_DIR, saved_name)

    contents = await file.read()
    with open(saved_path, "wb") as f:
        f.write(contents)

    client = get_groq_client()
    try:
        with open(saved_path, "rb") as audio_file:
            transcription = client.audio.transcriptions.create(
                file=(saved_name, audio_file.read()),
                model="whisper-large-v3",
                response_format="text",
            )
        transcript_text = str(transcription)
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=502, detail=f"Transcription failed: {exc}")

    summary = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.SUMMARIZATION_PROMPT.format(details=transcript_text),
        model=settings.GROQ_DEFAULT_MODEL,
    ).strip()

    extraction_raw = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.ENTITY_EXTRACTION_PROMPT.format(message=transcript_text),
        model=settings.GROQ_DEFAULT_MODEL,
        json_mode=True,
    )
    extracted = safe_json_parse(extraction_raw)

    return schemas.VoiceSummaryResponse(
        transcript=transcript_text,
        summary=summary,
        extracted=extracted,
    )
