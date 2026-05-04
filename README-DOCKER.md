# Customer Success Digital FTE - Docker Setup

## Quick Start

### Prerequisites
- Docker 20.10+
- Docker Compose 2.0+
- OpenAI API Key

### 1. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your OpenAI API key
OPENAI_API_KEY=sk-your-key-here
```

### 2. Start Services

```bash
# Using Make (recommended)
make install

# OR manually
docker-compose build
docker-compose up -d
make kafka-create-topics
docker-compose exec db psql -U postgres -d customer_success_crm -f /schema.sql
```

### 3. Verify Installation

```bash
# Check health
make health

# View logs
make logs

# Check running services
make ps
```

### 4. Access Services

- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health
- **PostgreSQL**: localhost:5432
- **Kafka**: localhost:9092

---

## Service Architecture

```
┌─────────────────────────────────────────────┐
│  Docker Compose Services                    │
├─────────────────────────────────────────────┤
│                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │ Backend  │  │  Worker  │  │ Outbound │ │
│  │ (FastAPI)│  │ (Kafka)  │  │ (Kafka)  │ │
│  │ :8000    │  └──────────┘  └──────────┘ │
│  └────┬─────┘                              │
│       │                                     │
│  ┌────▼─────┐  ┌──────────┐  ┌──────────┐ │
│  │PostgreSQL│  │  Kafka   │  │Zookeeper │ │
│  │(pgvector)│  │  :9092   │  │  :2181   │ │
│  │  :5432   │  └──────────┘  └──────────┘ │
│  └──────────┘                              │
└─────────────────────────────────────────────┘
```

---

## Services Explained

### 1. **db** (PostgreSQL + pgvector)
- **Image**: ankane/pgvector:latest
- **Purpose**: CRM database with vector search capabilities
- **Port**: 5432
- **Volume**: postgres_data (persistent storage)
- **Extensions**: pgvector, uuid-ossp

### 2. **kafka** (Message Broker)
- **Image**: bitnami/kafka:latest
- **Purpose**: Event streaming for async message processing
- **Port**: 9092
- **Topics**: 
  - customer.messages.inbound
  - customer.messages.processed
  - customer.responses.outbound
  - ticket.events

### 3. **zookeeper** (Kafka Coordinator)
- **Image**: bitnami/zookeeper:latest
- **Purpose**: Kafka cluster coordination
- **Port**: 2181

### 4. **backend** (FastAPI Application)
- **Build**: ./backend/Dockerfile
- **Purpose**: REST API server for channel webhooks
- **Port**: 8000
- **Command**: `uvicorn app.main:app --host 0.0.0.0 --port 8000`
- **Health**: GET /health

### 5. **worker** (Kafka Consumer)
- **Build**: ./backend/Dockerfile
- **Purpose**: Processes inbound messages, calls AI agent, creates tickets
- **Command**: `python -m app.worker`
- **Depends on**: db, kafka, backend

### 6. **outbound-worker** (Response Router)
- **Build**: ./backend/Dockerfile
- **Purpose**: Routes AI responses back to channels (Web/Gmail/WhatsApp)
- **Command**: `python -m app.channels.outbound`
- **Depends on**: db, kafka

---

## Common Commands

### Start/Stop Services

```bash
# Start all services
make up

# Start in development mode (hot-reload)
make up-dev

# Stop services
make down

# Stop and remove volumes
make down-v

# Restart services
make restart
```

### View Logs

```bash
# All services
make logs

# Backend only
make logs-backend

# Worker only
make logs-worker
```

### Database Operations

```bash
# PostgreSQL shell
make db-shell

# Run schema migration
make db-migrate

# Initialize database
make db-init
```

### Kafka Operations

```bash
# List topics
make kafka-topics

# Create topics
make kafka-create-topics

# View messages (manual)
docker-compose exec kafka kafka-console-consumer.sh \
  --bootstrap-server localhost:9092 \
  --topic customer.messages.inbound \
  --from-beginning
```

### Service Health

```bash
# Check all services
make health

# Check specific service
docker-compose ps backend
```

---

## Development Mode

Enable hot-reload for code changes:

```bash
# Start with development overrides
make up-dev

# OR
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up
```

Changes to `backend/app/` will automatically reload the application.

---

## Troubleshooting

### Backend won't start

```bash
# Check logs
make logs-backend

# Common issues:
# 1. Database not ready → wait for health check
# 2. Kafka not ready → wait 60s for Kafka startup
# 3. Missing API key → check .env file
```

### Worker not processing messages

```bash
# Check worker logs
make logs-worker

# Verify Kafka topics exist
make kafka-topics

# Create topics if missing
make kafka-create-topics
```

### Database connection failed

```bash
# Check PostgreSQL health
docker-compose exec db pg_isready -U postgres

# View database logs
docker-compose logs db

# Recreate database
make down-v
make up
```

### Kafka errors

```bash
# Restart Kafka services
docker-compose restart zookeeper kafka

# Wait 60 seconds for Kafka to fully start
sleep 60

# Recreate topics
make kafka-create-topics
```

---

## Clean Up

```bash
# Stop services
make down

# Remove volumes and images
make clean

# Full reset
make down-v
docker system prune -a
```

---

## Production Notes

For production deployment:
1. Use secrets management (not .env files)
2. Enable authentication on Kafka
3. Use managed PostgreSQL (RDS, Cloud SQL)
4. Add SSL/TLS certificates
5. Configure resource limits
6. Set up monitoring (Prometheus/Grafana)
7. Enable log aggregation
8. Use Kubernetes instead of docker-compose
