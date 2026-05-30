# Health Service

## Service Overview
The Health service is a Spring Boot API that calculates Body Mass Index (BMI) data based on height, weight, and age inputs.

## Prerequisites
- Java 8
- Gradle (or included Gradle Wrapper)
- Docker (optional, if you containerize locally)

## Setup / Installation
1. From repository root:
   ```bash
   cd health-service
   ```
2. Ensure the Gradle wrapper is executable (required once on macOS/Linux):
   ```bash
   chmod +x gradlew
   ```
3. Build the service:
   ```bash
   ./gradlew clean build
   ```
4. Run the service:
   ```bash
   ./gradlew bootRun
   ```
5. Service runs on `http://localhost:8083` by default.

Note: This service is not currently wired into `docker-compose.yml`.

## Environment Variables
No required `.env` keys are currently defined in code.

Application properties are set in `src/main/resources/application.properties` (for example `server.port=8083`).

## API Documentation
OpenAPI/Swagger spec is not currently configured. Core endpoint:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health/bmi?height=<m>&weight=<kg>&age=<years>` | Returns calculated BMI response |

## Testing
Run from `health-service`:

```bash
./gradlew test
```
