# Auth Service

## Service Overview
The Auth service provides user signup and login, stores user credentials in MongoDB, and issues JWT tokens for downstream service authentication.

## Prerequisites
- Java 8 (service is configured for Java 1.8)
- Gradle (or use included Gradle Wrapper)
- MongoDB 6+ (local instance or Docker)
- Docker and Docker Compose (optional, recommended)

## Setup / Installation
1. From repository root, enter service directory:
   ```bash
   cd authservice
   ```
2. Build the service:
   ```bash
   ./gradlew clean build
   ```
3. Start the service:
   ```bash
   ./gradlew bootRun
   ```
4. Service runs on `http://localhost:8080` by default.

Docker Compose option from repository root:
```bash
docker compose up --build authservice mongodb
```

## Environment Variables
| Key | Required | Default | Description |
|---|---|---|---|
| `SPRING_DATA_MONGODB_URI` | No | `mongodb://root:cfgmla23@localhost:27017` | Mongo connection string |
| `SPRING_DATA_MONGODB_DATABASE` | No | `test` | Mongo database name |
| `JWT_SECRET` | Recommended | `local_dev_jwt_secret_change_me_1234567890` | JWT signing secret |

Application properties in `src/main/resources/application.properties`:
- `jwt.expiration.ms=86400000` (token expiration in milliseconds)

## API Documentation
OpenAPI/Swagger spec is not currently configured. Core endpoints:

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/signup` | Register a new user |
| `POST` | `/api/auth/login` | Authenticate and return JWT token |

## Testing
Run from `authservice`:

```bash
./gradlew test
```
