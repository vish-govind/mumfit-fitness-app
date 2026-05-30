# Activity Tracking Service

## Service Overview
The Activity Tracking service stores and manages workout logs and user profile data for the MLA Fitness app. It exposes REST endpoints for creating, updating, listing, and deleting exercises, plus authenticated profile operations.

## Prerequisites
- Node.js 14+ (Docker image uses Node 14)
- npm 8+
- MongoDB 6+ (local instance or Docker)
- Docker and Docker Compose (optional, recommended)

## Setup / Installation
1. From the repository root, install dependencies:
   ```bash
   cd activity-tracking
   npm install
   ```
2. Start MongoDB (if not using Docker Compose):
   ```bash
   docker run --name mongodb -d -p 27017:27017 \
     -e MONGO_INITDB_ROOT_USERNAME=root \
     -e MONGO_INITDB_ROOT_PASSWORD=cfgmla23 \
     mongo:latest
   ```
3. Start the service:
   ```bash
   npm start
   ```
4. Service runs on `http://localhost:5300` by default.

Docker Compose option from repository root:
```bash
docker compose up --build activity-tracking mongodb
```

## Environment Variables
| Key | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5300` | HTTP port for the service |
| `MONGODB_URI` | No | `mongodb://localhost:27017/mla-fitnessapp` (or `config.json`) | Mongo connection string |
| `JWT_SECRET` | Yes in production | `local_dev_jwt_secret_change_me_1234567890` | Secret for validating bearer token |
| `NODE_ENV` | No | `development` | Enables production guard for JWT secret |

## API Documentation
OpenAPI/Swagger spec is not currently configured. Core endpoints:

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/exercises` | List all exercises | No |
| `POST` | `/exercises/add` | Create a new exercise | No |
| `GET` | `/exercises/:id` | Get one exercise | No |
| `PUT` | `/exercises/update/:id` | Update an exercise | No |
| `DELETE` | `/exercises/:id` | Delete an exercise | No |
| `GET` | `/users` | List users | No |
| `GET` | `/profile` | Get authenticated user profile | Yes (Bearer token) |
| `POST` | `/profile` | Update authenticated user profile | Yes (Bearer token) |
| `GET` | `/profile/:userId` | Legacy profile read route | Yes (Bearer token) |
| `POST` | `/profile/:userId` | Legacy profile update route | Yes (Bearer token) |

## Testing
Run from `activity-tracking`:

```bash
npm test
```

Cypress E2E options:

```bash
npm run cy:open
npm run cy:run
```
