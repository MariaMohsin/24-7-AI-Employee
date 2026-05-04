# Makefile for Customer Success Digital FTE
# Convenient commands for Docker operations

.PHONY: help build up down logs restart clean db-init test

help: ## Show this help message
	@echo "Customer Success Digital FTE - Docker Commands"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

build: ## Build all Docker images
	docker-compose build

up: ## Start all services
	docker-compose up -d

up-dev: ## Start all services in development mode
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml up

down: ## Stop all services
	docker-compose down

down-v: ## Stop all services and remove volumes
	docker-compose down -v

logs: ## Tail logs from all services
	docker-compose logs -f

logs-backend: ## Tail logs from backend only
	docker-compose logs -f backend

logs-worker: ## Tail logs from worker only
	docker-compose logs -f worker

restart: ## Restart all services
	docker-compose restart

restart-backend: ## Restart backend service
	docker-compose restart backend

restart-worker: ## Restart worker service
	docker-compose restart worker

clean: ## Remove all containers, volumes, and images
	docker-compose down -v --rmi all

db-init: ## Initialize database with schema
	docker-compose exec db psql -U postgres -d customer_success_crm -f /docker-entrypoint-initdb.d/init-db.sql

db-shell: ## Open PostgreSQL shell
	docker-compose exec db psql -U postgres -d customer_success_crm

db-migrate: ## Run database migrations (create tables from schema.sql)
	docker-compose exec db psql -U postgres -d customer_success_crm -f /schema.sql

backend-shell: ## Open shell in backend container
	docker-compose exec backend bash

worker-shell: ## Open shell in worker container
	docker-compose exec worker bash

ps: ## Show running containers
	docker-compose ps

health: ## Check health status of all services
	@echo "=== Service Health Status ==="
	@docker-compose ps
	@echo ""
	@echo "=== Backend Health Check ==="
	@curl -s http://localhost:8000/health | python -m json.tool || echo "Backend not responding"

kafka-topics: ## List Kafka topics
	docker-compose exec kafka kafka-topics.sh --bootstrap-server localhost:9092 --list

kafka-create-topics: ## Create required Kafka topics
	docker-compose exec kafka kafka-topics.sh --bootstrap-server localhost:9092 --create --topic customer.messages.inbound --partitions 3 --replication-factor 1
	docker-compose exec kafka kafka-topics.sh --bootstrap-server localhost:9092 --create --topic customer.messages.processed --partitions 3 --replication-factor 1
	docker-compose exec kafka kafka-topics.sh --bootstrap-server localhost:9092 --create --topic customer.responses.outbound --partitions 3 --replication-factor 1
	docker-compose exec kafka kafka-topics.sh --bootstrap-server localhost:9092 --create --topic ticket.events --partitions 3 --replication-factor 1

install: build up kafka-create-topics db-migrate ## Complete installation (build, start, create topics, migrate DB)
	@echo ""
	@echo "✓ Installation complete!"
	@echo "✓ Backend API: http://localhost:8000"
	@echo "✓ API Docs: http://localhost:8000/docs"
	@echo "✓ Health Check: http://localhost:8000/health"
