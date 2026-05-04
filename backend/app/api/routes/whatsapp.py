"""
Twilio WhatsApp Routes

  POST /webhooks/whatsapp   — inbound webhook (Twilio calls this)
  POST /api/v1/whatsapp/send — outbound proactive messages (your backend calls this)
"""
import logging
from typing import Optional

from fastapi import APIRouter, Form, Header, Request, Response
from pydantic import BaseModel

from app.agents.customer_support_agent import CustomerSupportAgent
from app.core.config import settings
from app.services.whatsapp_service import get_twilio_service

logger = logging.getLogger(__name__)
router = APIRouter()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _twiml(message: str) -> str:
    """Wrap a plain-text reply in a minimal TwiML envelope."""
    safe = (
        message
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )
    return (
        '<?xml version="1.0" encoding="UTF-8"?>'
        f"<Response><Message>{safe}</Message></Response>"
    )


def _twiml_response(text: str, status_code: int = 200) -> Response:
    return Response(content=_twiml(text), media_type="application/xml", status_code=status_code)


# ---------------------------------------------------------------------------
# Inbound webhook  (Twilio → your server → AI → Twilio reads TwiML reply)
# ---------------------------------------------------------------------------

@router.post("/webhooks/whatsapp", tags=["WhatsApp"])
async def twilio_whatsapp_webhook(
    request: Request,
    From: str = Form(...),
    Body: str = Form(...),
    MessageSid: str = Form(...),
    ProfileName: Optional[str] = Form(None),
    NumMedia: Optional[str] = Form("0"),
    x_twilio_signature: Optional[str] = Header(None),
):
    """
    Twilio webhook for inbound WhatsApp messages.

    Flow:
      1. (Optional) Validate Twilio signature
      2. Parse sender + message body from form fields
      3. Call Gemini AI with RAG context
      4. Return TwiML — Twilio delivers this as the reply to the sender
    """
    sender_raw = From  # e.g. "whatsapp:+923001234567"
    sender     = From.replace("whatsapp:", "")
    name       = ProfileName or sender

    logger.info(
        f"📱 WhatsApp inbound | from={sender} | sid={MessageSid} "
        f"| body={Body[:80]!r} | media={NumMedia}"
    )

    # --- Signature validation (enable in production) ---
    if settings.TWILIO_VALIDATE_SIGNATURE:
        if not x_twilio_signature:
            logger.warning("Missing X-Twilio-Signature header")
            return _twiml_response("Request could not be authenticated.", 403)

        form_params = dict(await request.form())
        full_url    = str(request.url)
        service     = get_twilio_service()

        if not service.validate_signature(full_url, form_params, x_twilio_signature):
            logger.warning(f"Invalid Twilio signature from {sender}")
            return _twiml_response("Authentication failed.", 403)

    # --- Ignore non-text messages (images, audio, etc.) ---
    if int(NumMedia or 0) > 0 and not Body.strip():
        logger.info(f"Media-only message from {sender} — skipping AI call")
        return _twiml_response(
            "Thanks for the file! Our team will review it and get back to you shortly."
        )

    # --- Call AI agent ---
    try:
        agent  = CustomerSupportAgent()
        result = await agent.process_message(
            customer_message=Body,
            customer_info={
                "name": name,
                "channel": "whatsapp",
                "phone": sender,
                "status": "active",
            },
        )
        reply = result.response_text
        logger.info(
            f"🤖 AI reply | intent={result.intent} | urgency={result.urgency} "
            f"| escalated={result.escalation_flag} | tokens={result.total_tokens}"
        )
    except Exception as exc:
        logger.error(f"Agent error: {exc}", exc_info=True)
        reply = (
            "Sorry, I'm having a technical issue right now. "
            "Our support team will get back to you shortly!"
        )

    return _twiml_response(reply)


# ---------------------------------------------------------------------------
# Outbound endpoint  (your backend → Twilio → WhatsApp user)
# ---------------------------------------------------------------------------

class OutboundMessageRequest(BaseModel):
    to: str       # e.g. "+923001234567"  (with or without "whatsapp:" prefix)
    message: str


class OutboundMessageResponse(BaseModel):
    success: bool
    to: str
    message: str


@router.post(
    "/api/v1/whatsapp/send",
    response_model=OutboundMessageResponse,
    tags=["WhatsApp"],
)
async def send_whatsapp_message(body: OutboundMessageRequest):
    """
    Send a proactive outbound WhatsApp message via Twilio.

    Use this to push notifications, follow-ups, or ticket updates to customers
    without waiting for them to message first.

    The recipient must have opted-in to receive messages
    (or be in the sandbox join list for testing).
    """
    logger.info(f"📤 Outbound WhatsApp | to={body.to} | len={len(body.message)}")

    service = get_twilio_service()
    success = await service.send_message(to=body.to, body=body.message)

    if success:
        return OutboundMessageResponse(
            success=True,
            to=body.to,
            message="Message dispatched successfully.",
        )

    return OutboundMessageResponse(
        success=False,
        to=body.to,
        message="Failed to send message. Check logs for details.",
    )
