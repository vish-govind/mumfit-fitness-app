# Analytics Service

## Service Overview
The Analytics service aggregates exercise data from MongoDB and returns user and weekly statistics for dashboards and reporting.

## Prerequisites
- Python 3.9+ (Docker image uses Python 3.9.7)
- pip
- MongoDB 6+ (local instance or Docker)
- Docker and Docker Compose (optional, recommended)

## Setup / Installation
1. From the repository root, create and activate a Python environment (recommended):
   ```bash
   cd analytics
   python3 -m venv .venv
   source .venv/bin/activate
   ```
2. Install dependencies:
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```
3. Start the service locally:
   ```bash
   python app.py
   ```
4. Service runs on `http://localhost:5050` by default.

Docker Compose option from repository root:
```bash
docker compose up --build analytics mongodb
```

## Environment Variables
| Key | Required | Default | Description |
|---|---|---|---|
| `MONGO_URI` | No | `mongodb://localhost:27017` | Mongo connection string |
| `MONGO_DB` | No | `mla-fitnessapp` | Mongo database name |
| `CORS_ORIGINS` | No | `*` | Allowed CORS origins (comma-separated) |
| `FLASK_DEBUG` | No | `false` | Flask debug mode |
| `FLASK_HOST` | No | `0.0.0.0` | Flask bind host |
| `FLASK_PORT` | No | `5050` | Flask bind port |

## API Documentation
OpenAPI/Swagger spec is not currently configured. Core endpoints:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Returns exercise documents |
| `GET` | `/stats` | Aggregated duration stats by user and exercise type |
| `GET` | `/stats/<username>` | Aggregated stats for a single user |
| `GET` | `/stats/weekly/?user=<u>&start=YYYY-MM-DD&end=YYYY-MM-DD` | Weekly summary for a user |

## Testing
From repository root (uses `pytest.ini` paths):

```bash
pytest
```

Or service-local:

```bash
cd analytics
pytest tests
```
