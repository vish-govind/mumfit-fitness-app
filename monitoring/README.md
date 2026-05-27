# Monitoring Stack

## Service Overview
The Monitoring directory contains observability configuration for the platform: Prometheus (metrics), Grafana (dashboards), Loki (logs), Promtail (log collection), and Node Exporter (host metrics).

## Prerequisites
- Docker Desktop / Docker Engine
- Docker Compose v2
- Access to Docker socket (for Promtail container discovery)

## Setup / Installation
From repository root, start monitoring components:

```bash
docker compose up -d prometheus grafana loki promtail node-exporter
```

Access points:
- Grafana: `http://localhost:3000` (default `admin` / `admin123`)
- Prometheus: `http://localhost:9090`
- Loki API: `http://localhost:3100`
- Node Exporter metrics: `http://localhost:9100/metrics`

To stop services:

```bash
docker compose down
```

## Environment Variables
No `.env` keys are required by files in this directory.

Runtime variables for Grafana credentials are currently set in `docker-compose.yml`:
- `GF_SECURITY_ADMIN_USER`
- `GF_SECURITY_ADMIN_PASSWORD`
- `GF_USERS_ALLOW_SIGN_UP`

## API Documentation
No application REST API is exposed from this directory. Core operational endpoints:

| Component | Endpoint | Description |
|---|---|---|
| Prometheus | `GET /api/v1/query` | PromQL query API |
| Loki | `POST /loki/api/v1/push` | Log ingestion endpoint |
| Grafana | `GET /api/health` | Grafana health endpoint |

## Testing
There is no service-local automated test suite in this directory.

Validation checks from repository root:

```bash
docker compose config
```

You can also verify provisioning files exist:

```bash
ls monitoring/prometheus/prometheus.yml
ls monitoring/loki/config.yml
ls monitoring/promtail/config.yml
ls monitoring/grafana/provisioning
```
