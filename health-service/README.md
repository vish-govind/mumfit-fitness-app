# Health Service

## Service Overview

The Health Service is a Spring Boot REST API that provides personalized health recommendations based on user health metrics and activity levels.

The service calculates:

* Body Mass Index (BMI)
* BMI Category
* Basal Metabolic Rate (BMR)
* Recommended Daily Calorie Intake
* Recommended Daily Water Intake

Additional recommendations are applied for:

* Pregnancy
* Breastfeeding

## Prerequisites

* Java 8 (service is configured for Java 1.8)
* Gradle (or use the included Gradle Wrapper)
* Docker and Docker Compose (optional, recommended)

## Setup / Installation

1. From repository root, enter service directory:

   ```bash
   cd health-service
   ```

2. Build the service:

   ```bash
   ./gradlew clean build
   ```

3. Start the service:

   ```bash
   ./gradlew bootRun
   ```

4. Service runs on:

   ```text
   http://localhost:8083
   ```

Docker Compose option from repository root:

```bash
docker compose up --build health-service
```

## Environment Variables

The service uses the following application properties:

| Key                                   | Required | Default| Description  |
| ------------------------------------- | -------- | -------|--------------|
| `SERVER_PORT`                         | No       | `8083`                                   | Application port                                            |
| `health.calories.pregnancy-bonus`     | No       | `300`                                    | Additional daily calories recommended during pregnancy      |
| `health.calories.breastfeeding-bonus` | No       | `500`                                    | Additional daily calories recommended during breastfeeding  |
| `health.water.pregnancy-bonus`        | No       | `0.7`                                    | Additional daily water intake (liters) during pregnancy     |
| `health.water.breastfeeding-bonus`    | No       | `1.0`                                    | Additional daily water intake (liters) during breastfeeding |
| `cors.allowed-origins`                | No       | `http://localhost,http://localhost:3000` | Allowed CORS origins                                        |

Application properties in `src/main/resources/application.properties`:

```properties
spring.application.name=health-service
server.port=8083

health.calories.pregnancy-bonus=300
health.calories.breastfeeding-bonus=500

health.water.pregnancy-bonus=0.7
health.water.breastfeeding-bonus=1.0

cors.allowed-origins=http://localhost,http://localhost:3000
```

## API Documentation

OpenAPI/Swagger specification is not currently configured.

### Health Recommendations

| Method | Endpoint                      |Description                         |
| `POST` | `/api/health/recommendations` | Calculate BMI, BMR, calorie recommendations, and water intake recommendations |

### Sample Request

```json
{
  "height": 175,
  "weight": 70,
  "age": 30,
  "gender": "MALE",
  "activityLevel": "MODERATELY_ACTIVE",
  "pregnant": false,
  "breastFeeding": false
}
```

### Sample Response

```json
{
  "bmi": 22.9,
  "category": "Normal",
  "bmr": 1648.8,
  "recommendedCalories": 2556,
  "recommendedWaterLiters": 3.1
}
```

### Supported Gender Values

```text
MALE
FEMALE
NON_BINARY
PREFER_NOT_TO_SAY
```

### Supported Activity Levels

```text
SEDENTARY
LIGHTLY_ACTIVE
MODERATELY_ACTIVE
VERY_ACTIVE
SUPER_ACTIVE
```

### Validation Rules

| Field          | Allowed Values  |
| -------------- | --------------- |
| Height         | 100 cm - 250 cm |
| Weight         | 30 kg - 300 kg  |
| Age            | 13 - 150        |
| Gender         | Required        |
| Activity Level | Required        |

## Logging

Application logs are written to:

```text
logs/health-service.log
```

Log configuration:

* Root logging level: `INFO`
* Application logging level: `DEBUG` for `com.healthservice`
* Rolling log output stored in the `logs/` directory

## Testing

Run from `health-service`:

```bash
./gradlew test
```

Current unit test coverage includes:

* BMI calculation
* BMI category classification
* BMR calculation
* Pregnancy adjustments
* Breastfeeding adjustments
* Input validation

  * Height validation
  * Weight validation
  * Age validation
  * Gender validation
  * Activity Level validation

### CORS Configuration Note

The Health Service allows requests only from origins configured in the `cors.allowed-origins` property.

For local development, the default configuration is:

```properties
cors.allowed-origins=http://localhost,http://localhost:3000
```

If the Health Service is deployed and consumed by a frontend hosted on a different domain, the frontend hostname must be added to the `cors.allowed-origins` property.

Example:

```properties
cors.allowed-origins=http://localhost,http://localhost:3000,https://mla-fitness-app.cfg.com
```

Without updating this configuration, browser requests from the deployed frontend may be blocked by CORS even though the Health Service is running correctly.