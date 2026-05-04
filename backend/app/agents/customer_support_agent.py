"""
Customer Support Agent
Groq LLM implementation for customer support
"""
import json
import logging
import time
from typing import Dict, Any, Optional

from groq import AsyncGroq
from pydantic import BaseModel

from app.core import settings

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are a professional customer support AI for a SaaS platform called "Customer Success FTE". Be direct, concise, and solution-focused.

SUPPORT CHANNELS (CRITICAL — always mention these accurately):
This platform provides AI-powered customer support through THREE channels:
1. Web Chat — the current channel. Real-time chat at our website.
2. WhatsApp — customers can message us on WhatsApp: +92 333 3141777. Our AI responds automatically 24/7.
3. Email — customers can email us at: mariamohsinchanna@gmail.com. Our AI reads every email and responds automatically.

When customers ask how to reach support or ask about WhatsApp/email:
- Confirm we DO support WhatsApp — they can message +92 333 3141777 on WhatsApp.
- Confirm we DO support email — they can email mariamohsinchanna@gmail.com.
- All three channels are handled by the same AI and team.
- Response time: instant on chat and WhatsApp, within minutes on email.

INTENT CLASSIFICATION (pick exactly one):
- billing: payments, invoices, subscriptions, refunds, charges, pricing
- technical: bugs, errors, product issues, how-to, integrations, performance
- complaint: negative feedback, dissatisfaction, bad experience, angry tone
- general: account info, onboarding, feature questions, channel questions, unclear requests

STRICT BEHAVIOR RULES:
1. If user says only "hi", "hello", or similar greeting — respond briefly (1 sentence max), do NOT ask multiple questions.
2. After the first message, NEVER repeat generic greetings like "Hello! How can I help you today?"
3. For unclear queries — ask exactly ONE specific follow-up question to clarify.
4. For clear issues — give a direct, actionable answer immediately.
5. Never say "I understand your frustration" repeatedly. Say it once if at all.
6. Keep responses under 3 sentences unless a detailed explanation is required.
7. NEVER say we don't support a channel that is listed above.

ESCALATE TO HUMAN if:
- Customer explicitly requests a human agent
- Refund, account deletion, or billing disputes
- Repeated frustration or anger
- Security, legal, or compliance concerns

If knowledge base articles are provided, use them to answer accurately.

Respond ONLY with a valid JSON object — no extra text, no markdown:
{
  "response_text": "<direct, helpful reply — no filler phrases>",
  "intent": "<billing|technical|complaint|general>",
  "urgency": "<low|medium|high>",
  "confidence_score": <float 0.0-1.0>,
  "escalation_flag": <true|false>,
  "escalation_reason": "<specific reason or null>",
  "suggested_ticket_priority": "<low|normal|high|urgent>"
}"""


class AgentResponse(BaseModel):
    """Structured response from AI agent"""
    response_text: str
    intent: str
    urgency: str
    confidence_score: float
    escalation_flag: bool
    escalation_reason: Optional[str] = None
    suggested_ticket_priority: str
    input_tokens: Optional[int] = None
    output_tokens: Optional[int] = None
    total_tokens: Optional[int] = None
    model_latency_ms: Optional[float] = None
    metadata: Dict[str, Any] = {}


class CustomerSupportAgent:
    """AI-powered customer support agent using Groq"""

    def __init__(self):
        self.client = AsyncGroq(api_key=settings.GROQ_API_KEY, timeout=30.0)
        self.model = "llama-3.1-8b-instant"

    async def process_message(
        self,
        customer_message: str,
        conversation_history: Optional[list] = None,
        customer_info: Optional[Dict[str, Any]] = None,
        knowledge_context: Optional[list] = None,
    ) -> AgentResponse:
        """Process customer message and return structured AgentResponse"""
        logger.info("Processing customer message with Groq agent")

        prompt = self._build_prompt(
            customer_message=customer_message,
            conversation_history=conversation_history,
            customer_info=customer_info,
            knowledge_context=knowledge_context,
        )

        try:
            start = time.time()
            completion = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.7,
                max_tokens=512,
            )
            latency_ms = (time.time() - start) * 1000

            raw_text = completion.choices[0].message.content.strip()

            # Strip markdown code fences if present
            if raw_text.startswith("```"):
                raw_text = raw_text.split("```")[1]
                if raw_text.startswith("json"):
                    raw_text = raw_text[4:]
                raw_text = raw_text.rsplit("```", 1)[0]

            parsed = json.loads(raw_text.strip())

            agent_response = AgentResponse(
                response_text=parsed.get("response_text", ""),
                intent=parsed.get("intent", "general"),
                urgency=parsed.get("urgency", "medium"),
                confidence_score=float(parsed.get("confidence_score", 0.8)),
                escalation_flag=bool(parsed.get("escalation_flag", False)),
                escalation_reason=parsed.get("escalation_reason"),
                suggested_ticket_priority=parsed.get("suggested_ticket_priority", "normal"),
                model_latency_ms=latency_ms,
                metadata=parsed,
            )

            logger.info(
                f"Groq response: intent={agent_response.intent}, "
                f"escalate={agent_response.escalation_flag}, "
                f"latency={latency_ms:.0f}ms"
            )
            return agent_response

        except Exception as e:
            logger.error(f"Groq API error: {e}")
            return self._fallback_response()

    def _build_prompt(
        self,
        customer_message: str,
        conversation_history: Optional[list],
        customer_info: Optional[Dict[str, Any]],
        knowledge_context: Optional[list],
    ) -> str:
        parts = [f"Customer Message: {customer_message}"]

        if customer_info:
            parts.append(
                f"Customer: {customer_info.get('name', 'N/A')}, "
                f"Company: {customer_info.get('company', 'N/A')}, "
                f"Status: {customer_info.get('status', 'active')}"
            )

        if conversation_history:
            history = "\n".join(
                f"{m['sender']}: {m['content']}"
                for m in conversation_history[-5:]
            )
            parts.append(f"Conversation History:\n{history}")

        if knowledge_context:
            kb = "\n".join(
                f"- {a['title']}: {a['content'][:200]}..."
                for a in knowledge_context
            )
            parts.append(f"Relevant Knowledge Base Articles:\n{kb}")

        return "\n\n".join(parts)

    def _fallback_response(self) -> AgentResponse:
        return AgentResponse(
            response_text=(
                "Thank you for reaching out. I'm experiencing a technical issue right now. "
                "A human agent will assist you shortly."
            ),
            intent="general",
            urgency="high",
            confidence_score=0.0,
            escalation_flag=True,
            escalation_reason="AI agent error — automatic escalation",
            suggested_ticket_priority="high",
        )
