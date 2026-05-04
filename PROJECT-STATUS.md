# Customer Success FTE — Project Status
**Last Updated:** 2026-04-29  
**Branch:** 006-event-driven-aws-deployment

---

## OVERALL PROGRESS: ~85% Complete

---

## ✅ COMPLETE (Fully Built & Working)

### 1. Backend — FastAPI Application
- `app/main.py` — app startup, CORS, router registration
- `app/core/config.py` — all settings (DB, Kafka, Gemini, SASL/SSL)
- `app/api/routes/health.py` — `/health` endpoint
- `app/api/routes/chat.py` — `/api/v1/chat` (WORKING, tested)
- `app/api/routes/channels.py` — `/api/v1/channels/web/submit`, `/gmail/webhook`, `/whatsapp/webhook`
- `app/db/database.py` — async SQLAlchemy session factory

### 2. Database Models
- `Customer` + `CustomerIdentifier` (cross-channel identity)
- `Conversation` + `Message`
- `Ticket`
- `KnowledgeBase` (with pgvector embedding column)
- `Metrics` / `AgentMetrics`
- `Channel`

### 3. Repositories (CRUD Layer)
- `CustomerRepository` + `CustomerIdentifierRepository`
  - `get_by_channel_and_identifier()` — exact channel match
  - `get_by_any_identifier()` — **cross-channel lookup** (NEW)
- `ConversationRepository`
- `MessageRepository`
- `TicketRepository`
- `KnowledgeRepository`
- `MetricsRepository`

### 4. AI Agent (Google Gemini)
- `agents/customer_support_agent.py` — Gemini integration
  - System prompt with correct channel info (WhatsApp: +92 333 3141777, Email: mariamohsinchanna@gmail.com)
  - Intent classification (billing / technical / complaint / general)
  - Escalation logic
  - JSON structured output
- `agents/service.py` — AgentService wrapper
- `agents/tools/` — DB tools, conversation tools, knowledge tools
- `intelligence/rag.py` — RAG with embedding cache
- `intelligence/metrics.py` — MetricsCollector

### 5. Kafka Integration
- `kafka/config.py` — KafkaConfig with aiokafka-compatible params + SASL/SSL support
- `kafka/producer.py` — async producer singleton (fixed: removed invalid `retries` param)
- `kafka/consumer.py` — async consumer
- Topics: `customer.messages.inbound`, `customer.messages.processed`, `customer.responses.outbound`, `ticket.events`

### 6. Channel Handlers
- `channels/web.py` — Web form → Kafka ✅
- `channels/gmail.py` — Email webhook → Kafka ✅ (send is MOCK)
- `channels/whatsapp.py` — WhatsApp webhook → Kafka ✅ (send is MOCK)
- `channels/adapter.py` — Normalizes all 3 channels to standard format
- `channels/outbound.py` — Routes AI responses back to channels

### 7. Kafka Worker
- `worker.py` — Full pipeline:
  1. Consume inbound message from Kafka
  2. **Cross-channel customer lookup** (NEW) — same email links web + email + WhatsApp
  3. Find or create conversation
  4. Store inbound message in DB
  5. Call Gemini AI agent
  6. Store AI response as outbound message
  7. Publish outbound event to Kafka
  8. Create ticket if escalation needed
  9. Track metrics

### 8. Frontend Dashboard
- `app/page.tsx` — Main page with sidebar + tab switcher
- `app/layout.tsx` — Light theme, Inter font
- `components/HeroSection.tsx` — Hero card, 3 channel cards with real contact details
- `components/ChatSection.tsx` — Bubble chat UI, typing indicator, input bar
- `components/WebSupportForm.tsx` — **MANDATORY WEB FORM** ✅
  - Fields: Name, Email, Subject, Category (dropdown), Message
  - Client-side validation
  - POST to `/api/v1/channels/web/submit`
  - Success state with Reference ID
  - Loading spinner
- `components/Sidebar.tsx` — Desktop sidebar + mobile drawer
- `components/StatsCard.tsx` — Stats cards with icons
- Tab switcher: **Live Chat** | **Support Form**

### 9. Docker Compose (Local Dev)
- PostgreSQL (pgvector) on port 5432
- Zookeeper on port 2181
- Kafka on ports 9092 (Docker internal) + 29092 (host access) ✅ FIXED dual-listener
- Backend on port 8000
- Worker (Kafka consumer)
- Outbound worker
- Frontend on port 3000

### 10. Production Infrastructure (Code Written)
- `infra/terraform/` — AWS EKS + VPC + ECR + Secrets Manager
- `infra/k8s/` — All Kubernetes manifests (namespaces, configmap, secrets, deployments, ingress, HPA)
- `infra/k8s/monitoring/` — Prometheus + Grafana
- `.github/workflows/ci-cd.yml` — Full CI/CD (test → build → staging → production with manual approval)
- `scripts/` — Setup, build, deploy, smoke test scripts

---

## ❌ NOT COMPLETE (Mock / Not Deployed)

### 1. WhatsApp Business API — MOCK
**File:** `channels/whatsapp.py` → `send_whatsapp_message()`  
**Status:** Logs to console only, does NOT actually send WhatsApp messages  
**To complete:** Need Meta Business account + verified number + webhook URL registration

### 2. Gmail API — MOCK
**File:** `channels/gmail.py` → `send_email_response()`  
**Status:** Logs to console only, does NOT actually send emails  
**To complete:** Need Google Cloud project + Gmail API credentials + OAuth2 setup

### 3. Real WhatsApp Webhook (Incoming)
**Status:** Endpoint `/api/v1/channels/whatsapp/webhook` exists and processes correctly BUT needs actual WhatsApp Business API to call it  
**In demo:** Can be tested manually via curl/Postman

### 4. Real Gmail Webhook (Incoming)
**Status:** Endpoint `/api/v1/channels/gmail/webhook` exists BUT needs Google Cloud Pub/Sub to call it  
**In demo:** Can be tested manually via curl/Postman

### 5. AWS Production Deployment
**Status:** All Terraform + K8s code written but NOT deployed  
**Reason:** Needs real AWS account with billing enabled  
**Files ready:** `infra/terraform/`, `infra/k8s/`, `scripts/`

### 6. Domain + SSL Certificate
**Status:** Not configured  
**Reason:** Needs real domain name purchase + Route53 setup

### 7. Redpanda Cloud (Production Kafka)
**Status:** Code supports it via SASL_SSL settings in `kafka/config.py` but NOT connected  
**Reason:** Needs Redpanda Cloud account + credentials

---

## ⚠️ BUGS FIXED IN THIS SESSION

| Bug | Fix Applied |
|-----|-------------|
| DB connection refused (`@db:5432`) | Changed to `@localhost:5432` in `.env` |
| Port 8000 blocked by `todo-backend` | `docker stop todo-backend` |
| AI says "we don't support WhatsApp" | Added SUPPORT CHANNELS section to system prompt |
| `aiokafka` crash: invalid param `retries` | Removed from `producer_config` |
| `aiokafka` crash: invalid param `max_in_flight_requests_per_connection` | Removed (auto-set by `enable_idempotence`) |
| Kafka unreachable from host (`kafka:9092`) | Added dual-listener + port 29092 to docker-compose |
| Kafka bootstrap pointing to wrong port | Changed `KAFKA_BOOTSTRAP_SERVERS=localhost:29092` in `.env` |

---

## 📋 WHAT WORKS RIGHT NOW (After Restart)

```
✅ GET  /health                          — health check
✅ POST /api/v1/chat                     — AI chat (Gemini)
✅ POST /api/v1/channels/web/submit      — web form → Kafka
✅ POST /api/v1/channels/gmail/webhook   — email → Kafka (manual test)
✅ POST /api/v1/channels/whatsapp/webhook — WhatsApp → Kafka (manual test)
✅ GET  /docs                            — Swagger UI
✅ Frontend at http://localhost:3000     — Dashboard with Chat + Web Form
```

---

## 🧪 HOW TO TEST MANUALLY

### Chat (working):
```
http://localhost:3000 → Live Chat tab → type anything
```

### Web Form (working):
```
http://localhost:3000 → Support Form tab → fill form → Submit
```

### WhatsApp webhook (manual test):
```powershell
$body = '{"message_id":"wa001","from_number":"+923333141777","text":"I need help","sender_name":"Maria"}'
Invoke-RestMethod -Uri "http://localhost:8000/api/v1/channels/whatsapp/webhook" -Method POST -Body $body -ContentType "application/json"
```

### Gmail webhook (manual test):
```powershell
$body = '{"message_id":"gmail001","sender":"mariamohsinchanna@gmail.com","subject":"Need help","body":"My account is not working"}'
Invoke-RestMethod -Uri "http://localhost:8000/api/v1/channels/gmail/webhook" -Method POST -Body $body -ContentType "application/json"
```

---

## 🗂️ KEY FILES REFERENCE

| Purpose | File |
|---------|------|
| All settings / env vars | `backend/app/core/config.py` |
| Local env vars | `backend/.env` |
| AI system prompt | `backend/app/agents/customer_support_agent.py` |
| Kafka topics | `backend/app/kafka/config.py` → `KafkaTopics` |
| Cross-channel lookup | `backend/app/curd/customer.py` → `get_by_any_identifier()` |
| Full message pipeline | `backend/app/worker.py` |
| Web form component | `frontend/components/WebSupportForm.tsx` |
| Main dashboard page | `frontend/app/page.tsx` |
| Docker services | `docker-compose.yml` |
| CI/CD pipeline | `.github/workflows/ci-cd.yml` |
