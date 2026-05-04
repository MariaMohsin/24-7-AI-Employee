# Quick Start - Customer Success Digital FTE

## 🚀 Kal Subah Start Karne Ke Liye (Tomorrow Morning)

### Step 1: Docker Check ✅
```bash
# Docker running hai ya nahi check karo
docker --version
docker-compose --version

# Docker Desktop start karo
```

### Step 2: Environment Setup 🔧
```bash
# Project folder mein jao
cd /mnt/c/Users/HP/Desktop/hackathon-5

# .env file banao
cp .env.example .env

# .env file edit karo aur OpenAI API key dalo
nano .env
# Ya Windows Notepad se:
notepad .env

# Is line ko edit karo:
OPENAI_API_KEY=sk-your-actual-key-here
```

### Step 3: Run! 🎯
```bash
# Option 1: Automated (Easiest)
./start.sh

# Option 2: Make command
make install

# Option 3: Manual
docker-compose build
docker-compose up -d
```

### Step 4: Verify ✔️
```bash
# Health check
curl http://localhost:8000/health

# Logs dekho
docker-compose logs -f backend
```

---

## 🧪 Test Karo

### Test Message Bhejo
```bash
curl -X POST http://localhost:8000/api/v1/channels/web/submit \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "subject": "Test",
    "message": "Hello, I need help",
    "priority": "normal"
  }'
```

### Worker Logs Dekho
```bash
docker-compose logs worker
```

---

## 📚 Important Files

1. **PROJECT-HISTORY.md** - Complete project ki history
2. **README-DOCKER.md** - Docker documentation
3. **Makefile** - All commands
4. **.env** - Your API key (add karna hai)

---

## 🛑 Stop Karne Ke Liye

```bash
# Sab services stop karo
docker-compose down

# Volumes bhi delete karo (fresh start ke liye)
docker-compose down -v
```

---

## 🆘 Problem Aye To

### Port already in use
```bash
# Check karo kya use kar raha hai
lsof -i :8000
lsof -i :5432
lsof -i :9092
```

### Kafka nahi start ho raha
```bash
# 60 seconds wait karo
sleep 60

# Logs check karo
docker-compose logs kafka
```

### Database error
```bash
# Database restart karo
docker-compose restart db
```

---

## ✅ What's Working

- ✅ Complete backend (FastAPI)
- ✅ AI Agent (OpenAI GPT-4)
- ✅ RAG System (vector search)
- ✅ Kafka messaging
- ✅ PostgreSQL database
- ✅ 3 channels (Web/Gmail/WhatsApp)
- ✅ Docker containers

## ❌ What's Missing

- ❌ Next.js frontend
- ❌ Knowledge base articles (seeding)
- ❌ Tests
- ❌ Kubernetes

---

**Bas `./start.sh` run karo aur kaam chalega! 🎉**

**Good Night! Kal milte hain! 😴**
