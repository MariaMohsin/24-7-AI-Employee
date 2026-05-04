"""
Twilio WhatsApp Service
Handles message sending and webhook signature validation.
Structured to support Sandbox → Business API upgrade without changing callers.
"""
import asyncio
import logging
from functools import partial
from typing import Optional

from app.core.config import settings

logger = logging.getLogger(__name__)


class TwilioWhatsAppService:
    """
    Thin wrapper around the Twilio client.
    Lazy-initialised so startup doesn't fail when credentials are absent.
    """

    def __init__(self) -> None:
        self._client = None
        self._validator = None

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _get_client(self):
        if self._client is None:
            from twilio.rest import Client  # lazy import
            self._client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        return self._client

    def _get_validator(self):
        if self._validator is None:
            from twilio.request_validator import RequestValidator  # lazy import
            self._validator = RequestValidator(settings.TWILIO_AUTH_TOKEN)
        return self._validator

    @staticmethod
    def _with_whatsapp_prefix(number: str) -> str:
        """Ensure the number carries the 'whatsapp:' URI prefix Twilio expects."""
        return number if number.startswith("whatsapp:") else f"whatsapp:{number}"

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def validate_signature(self, url: str, params: dict, signature: str) -> bool:
        """
        Validate that an incoming webhook request genuinely came from Twilio.
        Call this before trusting any webhook payload.
        """
        try:
            return self._get_validator().validate(url, params, signature)
        except Exception as exc:
            logger.error(f"Signature validation error: {exc}")
            return False

    async def send_message(self, to: str, body: str) -> bool:
        """
        Send a WhatsApp message via Twilio (works for both Sandbox and Business API).

        Args:
            to:   Recipient phone number e.g. "+923001234567" or "whatsapp:+923001234567"
            body: Plain-text message body (max 1600 chars for WhatsApp)

        Returns:
            True on success, False on any error.
        """
        to_number   = self._with_whatsapp_prefix(to)
        from_number = self._with_whatsapp_prefix(settings.TWILIO_WHATSAPP_NUMBER)

        try:
            client = self._get_client()
            # Twilio SDK is synchronous — run in thread pool to stay non-blocking.
            create_fn = partial(
                client.messages.create,
                from_=from_number,
                to=to_number,
                body=body,
            )
            loop = asyncio.get_event_loop()
            msg = await loop.run_in_executor(None, create_fn)
            logger.info(f"✅ WhatsApp sent | sid={msg.sid} to={to_number}")
            return True

        except Exception as exc:
            logger.error(f"❌ Twilio send failed to {to_number}: {exc}", exc_info=True)
            return False


# ------------------------------------------------------------------
# Module-level singleton
# ------------------------------------------------------------------

_service: Optional[TwilioWhatsAppService] = None


def get_twilio_service() -> TwilioWhatsAppService:
    """Return the shared TwilioWhatsAppService instance (created on first call)."""
    global _service
    if _service is None:
        _service = TwilioWhatsAppService()
    return _service
