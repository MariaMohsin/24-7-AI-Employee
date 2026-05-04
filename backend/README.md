---
title: Customer Success Bot API
emoji: 🤖
colorFrom: blue
colorTo: purple
sdk: docker
pinned: false
---

# Customer Success Bot — Backend API

AI-powered customer support backend built with FastAPI and Groq LLaMA.

## Demo Video

[![Project Overview](https://img.youtube.com/vi/T9LIuc1Hg0M/0.jpg)](https://youtu.be/T9LIuc1Hg0M?si=W5vFJFF2OP5peB5d)

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | App info |
| GET | `/health` | Health check |
| POST | `/api/v1/chat` | Web chat (JSON) |
| POST | `/webhooks/whatsapp` | Twilio WhatsApp webhook |
| POST | `/api/v1/whatsapp/send` | Send outbound WhatsApp |

## Environment Variables (set as Secrets in HF Space)

| Variable | Description |
|----------|-------------|
| `GROQ_API_KEY` | Groq API key |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token |
| `TWILIO_WHATSAPP_NUMBER` | e.g. `whatsapp:+14155238886` |
| `ENVIRONMENT` | `production` |

## Tech Stack

- FastAPI + Uvicorn
- Groq LLaMA 3.1 8B Instant
- Twilio WhatsApp
