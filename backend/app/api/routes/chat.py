"""
Synchronous Chat API Route
Direct AI response endpoint for the web UI - bypasses Kafka for instant replies
"""
import logging
from pydantic import BaseModel
from fastapi import APIRouter

from app.agents.customer_support_agent import CustomerSupportAgent

logger = logging.getLogger(__name__)
router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    name: str = "Guest"
    email: str = "guest@chat.com"


class ChatResponse(BaseModel):
    response: str
    intent: str
    escalated: bool
    ticket_priority: str


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Synchronous chat endpoint — calls Groq directly and returns AI response instantly."""
    logger.info(f"Chat: {request.message[:80]}")

    agent = CustomerSupportAgent()
    result = await agent.process_message(
        customer_message=request.message,
        customer_info={"name": request.name, "status": "active"},
    )

    return ChatResponse(
        response=result.response_text,
        intent=result.intent,
        escalated=result.escalation_flag,
        ticket_priority=result.suggested_ticket_priority,
    )
