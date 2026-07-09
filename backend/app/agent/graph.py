"""
LangGraph AI Agent workflow.

Graph shape (as required by the spec):

    User Input -> Intent Detection -> Tool Selection -> Tool Execution
               -> LLM Response -> Database Update

We model this as a StateGraph with explicit nodes for each stage so the
control flow is transparent and each stage is independently testable.
"""
from __future__ import annotations
from typing import Any, Dict, Optional, TypedDict

from langgraph.graph import StateGraph, END
from sqlalchemy.orm import Session

from app.groq_client import chat_completion, safe_json_parse
from app.core.config import settings
from app.agent import prompts
from app.agent.tools import (
    log_interaction_tool,
    edit_interaction_tool,
    search_interaction_tool,
    summarize_interactions_tool,
    suggest_followup_tool,
)


class AgentState(TypedDict, total=False):
    message: str
    session_id: str
    db: Session
    intent: str
    tool_used: str
    tool_result: Dict[str, Any]
    reply: str
    form_autofill: Optional[Dict[str, Any]]


# ---------------------------------------------------------------------------
# Node: Intent Detection
# ---------------------------------------------------------------------------
def node_intent_detection(state: AgentState) -> AgentState:
    raw = chat_completion(
        system_prompt=prompts.SYSTEM_PROMPT,
        user_prompt=prompts.INTENT_DETECTION_PROMPT.format(message=state["message"]),
        model=settings.GROQ_DEFAULT_MODEL,
        json_mode=True,
    )
    parsed = safe_json_parse(raw)
    intent = parsed.get("intent", "general")
    valid_intents = {
        "log_interaction", "edit_interaction", "search_interaction",
        "summarize_interactions", "suggest_followup", "general",
    }
    if intent not in valid_intents:
        intent = "general"
    state["intent"] = intent
    return state


# ---------------------------------------------------------------------------
# Node: Tool Selection + Execution (combined - selection maps intent -> tool)
# ---------------------------------------------------------------------------
TOOL_MAP = {
    "log_interaction": ("LogInteractionTool", log_interaction_tool),
    "edit_interaction": ("EditInteractionTool", edit_interaction_tool),
    "search_interaction": ("SearchInteractionTool", search_interaction_tool),
    "summarize_interactions": ("SummarizeInteractionsTool", summarize_interactions_tool),
    "suggest_followup": ("SuggestFollowupTool", suggest_followup_tool),
}


def node_tool_selection_execution(state: AgentState) -> AgentState:
    intent = state["intent"]

    if intent == "general":
        state["tool_used"] = "none"
        state["tool_result"] = {}
        return state

    tool_name, tool_fn = TOOL_MAP[intent]
    result = tool_fn(state["message"], state["db"])
    state["tool_used"] = tool_name
    state["tool_result"] = result

    if intent == "log_interaction":
        state["form_autofill"] = result.get("form_autofill")

    return state


# ---------------------------------------------------------------------------
# Node: LLM Response generation
# ---------------------------------------------------------------------------
def node_llm_response(state: AgentState) -> AgentState:
    intent = state["intent"]
    result = state.get("tool_result", {})

    if intent == "general":
        reply = chat_completion(
            system_prompt=prompts.SYSTEM_PROMPT,
            user_prompt=state["message"],
            model=settings.GROQ_DEFAULT_MODEL,
            temperature=0.5,
        ).strip()

    elif intent == "log_interaction":
        summary = result.get("summary", "")
        hcp = result.get("form_autofill", {}).get("hcp_name", "the HCP")
        reply = (
            f"Got it — I've logged the interaction with {hcp} and auto-filled the form. "
            f"Summary: {summary}"
        )

    elif intent == "edit_interaction":
        if result.get("error"):
            reply = result["error"]
        else:
            reply = "I've updated the interaction record with the new details you provided."

    elif intent == "search_interaction":
        count = result.get("count", 0)
        reply = (
            f"I found {count} matching interaction(s)."
            if count else "I couldn't find any matching interactions."
        )

    elif intent == "summarize_interactions":
        reply = result.get("summary", "No summary available.")

    elif intent == "suggest_followup":
        reply = result.get("recommendations", "No recommendations available.")

    else:
        reply = "I'm not sure how to help with that yet."

    state["reply"] = reply
    return state


# ---------------------------------------------------------------------------
# Node: Database Update (final confirmation / no-op passthrough)
# ---------------------------------------------------------------------------
def node_database_update(state: AgentState) -> AgentState:
    # Persistence already happens inside the tool nodes (Log/Edit tools commit
    # directly). This node exists as an explicit workflow stage per spec, and
    # is the place to add audit logging / event publishing in the future.
    return state


def build_agent_graph():
    graph = StateGraph(AgentState)

    graph.add_node("intent_detection", node_intent_detection)
    graph.add_node("tool_selection_execution", node_tool_selection_execution)
    graph.add_node("llm_response", node_llm_response)
    graph.add_node("database_update", node_database_update)

    graph.set_entry_point("intent_detection")
    graph.add_edge("intent_detection", "tool_selection_execution")
    graph.add_edge("tool_selection_execution", "llm_response")
    graph.add_edge("llm_response", "database_update")
    graph.add_edge("database_update", END)

    return graph.compile()


_compiled_graph = None


def get_agent_graph():
    global _compiled_graph
    if _compiled_graph is None:
        _compiled_graph = build_agent_graph()
    return _compiled_graph


def run_agent(message: str, session_id: str, db: Session) -> AgentState:
    graph = get_agent_graph()
    initial_state: AgentState = {"message": message, "session_id": session_id, "db": db}
    final_state = graph.invoke(initial_state)
    return final_state
