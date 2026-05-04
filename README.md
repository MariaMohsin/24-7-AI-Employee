# 24/7 AI Customer Support Employee

An AI-powered customer support system that handles web chat and WhatsApp messages automatically using Groq LLaMA 3.1 — no human needed.

## Demo Video

[![Watch the Demo](https://img.youtube.com/vi/T9LIuc1Hg0M/0.jpg)](https://youtu.be/T9LIuc1Hg0M?si=W5vFJFF2OP5peB5d)

## Live Links

| Service | URL |
|---------|-----|
| Backend API | https://mariamohsin-customer-fte.hf.space |
| API Docs | https://mariamohsin-customer-fte.hf.space/docs |
| HF Space | https://huggingface.co/spaces/MariaMohsin/customer-fte |

---

## What It Does

- Customers message on **WhatsApp** or the **Web Chat** dashboard
- AI instantly reads the message, classifies the intent, and replies
- If the issue is serious (billing dispute, angry customer, legal), it **escalates to a human**
- All responses are under 3 seconds

## Features

- **Web Chat Dashboard** — real-time chat UI built with Next.js
- **WhatsApp Bot** — powered by Twilio, customers just message a number
- **Intent Classification** — automatically tags every message: `billing`, `technical`, `complaint`, or `general`
- **Escalation Logic** — flags urgent cases with priority level
- **Always On** — deployed on Hugging Face Spaces, runs 24/7

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Model | Groq — LLaMA 3.1 8B Instant |
| Backend | FastAPI (Python) |
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| WhatsApp | Twilio WhatsApp Sandbox |
| Deployment | Hugging Face Spaces (Docker) |
| Server | Uvicorn (ASGI) |

---

## How It Works

```
Customer (WhatsApp / Web)
        │
        ▼
  Twilio Webhook / REST API
        │
        ▼
  FastAPI Backend
        │
        ▼
  Groq LLaMA 3.1 8B
  (intent + response)
        │
        ▼
  TwiML reply → WhatsApp
  JSON reply  → Web Chat UI
```

1. Customer sends a message on WhatsApp or the web dashboard
2. Twilio forwards WhatsApp messages to the backend webhook
3. The AI agent classifies intent and generates a professional reply
4. Response is returned as TwiML (WhatsApp) or JSON (web)
5. If escalation is needed, the ticket is flagged as `high` or `urgent`

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | App info |
| GET | `/health` | Health check |
| POST | `/api/v1/chat` | Web chat |
| POST | `/webhooks/whatsapp` | Twilio inbound webhook |
| POST | `/api/v1/whatsapp/send` | Send outbound WhatsApp |

### Chat Request Example

```bash
curl -X POST https://mariamohsin-customer-fte.hf.space/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "I have a billing issue", "name": "Ali"}'
```

### Chat Response Example

```json
{
  "response": "Could you please share your invoice number so I can look into the billing issue right away?",
  "intent": "billing",
  "escalated": false,
  "ticket_priority": "normal"
}
```

---

## Project Structure

```
hackathon-5/
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── agents/           # Groq AI agent
│   │   ├── api/routes/       # chat, whatsapp, health endpoints
│   │   ├── core/             # config & settings
│   │   ├── services/         # Twilio service
│   │   └── main.py           # FastAPI app entry point
│   ├── requirements.txt
│   └── Dockerfile            # HF Spaces Docker config
├── frontend/                 # Next.js dashboard
│   ├── app/                  # Pages
│   ├── components/           # UI components
│   └── package.json
└── docker-compose.yml        # Local development
```

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

```env
GROQ_API_KEY=your_groq_api_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
ENVIRONMENT=production
```

---

## Run Locally

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:3000`

---

## Built by

Maria Mohsin — [GitHub](https://github.com/MariaMohsin)
