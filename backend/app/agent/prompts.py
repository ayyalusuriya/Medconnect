"""
Centralized, optimized LLM prompts used across the LangGraph agent.
Keeping prompts in one module makes them easy to test and version.
"""

SYSTEM_PROMPT = """You are Aria, an AI assistant embedded in a pharmaceutical CRM used by \
field sales representatives to log interactions with Healthcare Professionals (HCPs/doctors).
You are precise, concise, and professional. You never invent facts that were not stated by \
the user. When information is missing, leave the corresponding field empty rather than guessing."""

INTENT_DETECTION_PROMPT = """Classify the user's message into exactly one intent.
Return ONLY a JSON object: {{"intent": "<intent>"}}

Valid intents:
- "log_interaction": user is describing a new HCP interaction/meeting/call to be recorded
- "edit_interaction": user wants to change/update a previously logged interaction
- "search_interaction": user wants to find/look up past interactions
- "summarize_interactions": user wants a summary of multiple past interactions
- "suggest_followup": user is asking for follow-up recommendations
- "general": greeting, small talk, or anything else

User message: "{message}"
"""

ENTITY_EXTRACTION_PROMPT = """Extract structured information from the sales rep's free-text \
note about an HCP interaction. Return ONLY valid JSON matching this exact schema:

{{
  "hcp_name": string or null,
  "interaction_type": one of ["Meeting", "Call", "Email", "Conference", "Follow Up"] or null,
  "products": [string],
  "topics": string or null,
  "materials_shared": string or null,
  "samples_distributed": string or null,
  "sentiment": one of ["Positive", "Neutral", "Negative"] or null,
  "outcomes": string or null,
  "followups": string or null
}}

Rules:
- Only extract what is explicitly stated or strongly implied.
- "Doctor liked X" implies Positive sentiment. "Doctor was unsure/hesitant" implies Neutral. \
"Doctor declined/unhappy" implies Negative.
- Combine product names discussed as topics if not separately distinguishable.
- If a follow-up timeframe is mentioned (e.g. "after two weeks"), put it in followups.

Text: "{message}"
"""

SUMMARIZATION_PROMPT = """Write a concise, professional 2-3 sentence summary of the following \
HCP interaction, suitable for a CRM record. Be factual, avoid filler.

Interaction details:
{details}
"""

FOLLOWUP_PROMPT = """Based on the interaction history below for this HCP, suggest 2-3 specific, \
actionable follow-up recommendations for the sales representative. Be concrete (what to bring, \
what to discuss, timing). Return plain text, one recommendation per line prefixed with "- ".

Interaction history:
{history}
"""

SENTIMENT_PROMPT = """Classify the overall sentiment expressed by the HCP (doctor) in the text \
below as exactly one of: Positive, Neutral, Negative. Return ONLY the single word.

Text: "{message}"
"""

MULTI_TURN_CHAT_PROMPT = """You are continuing a conversation with a pharma sales rep who is \
logging an interaction via chat. Conversation so far:
{history}

Latest message: "{message}"

Respond helpfully and briefly (2-4 sentences). If you already have enough information to log \
the interaction, confirm what you extracted and tell them the form has been auto-filled. If \
information is missing (e.g. doctor name or interaction type), ask a short clarifying question.
"""
