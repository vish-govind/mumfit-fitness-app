# MLA Fitness App

A simple and interactive fitness tracking application built with multiple microservices and programming languages. This application allows users to track their exercises and monitor their progress over time.

The Activity Tracking functionality uses the MERN stack (MongoDB, Express.js, React, Node.js), the Analytics service uses Python/Flask and the Authentication, Health Recommendation and Journal  Microservice using Java.

![Screenshot](screenshots/mumfit.png)  

### Project Setup Instructions

- One fork per group: Before you begin, one member of your group should fork this repository.
- Each group member should clone the forked version of the repository to their local environment or GitHub Codespace.
- All project work should be done in your group's fork.

### Current Features

- User registration for personalized tracking
- Personalized profile page to maintain user profile information
- Log various types of exercises with descriptions, duration, and date
- See weekly and overall statistics
- Streak and water intake tracking 
- Track your mood and positive moments with Bright Spots
- Get BMI and personalized health recommendations from BMI and nutrition tab 
- Interactive UI with Material-UI components
- Real-time data persistence with MongoDB

### Prerequisites

- Node.js
- MongoDB
- npm or yarn
- Python Flask
- Java 8
(all already installed in the devcontainer)

## Development in Github Codespaces

#### Starting a new Devcontainer

1. Click on "Code"
2. Switch to the "Codespaces" tab
3. Create new Codespace from main
<img src="screenshots/codespaces.png" width="300"/>


4. Open Codespace in VS code for best experience:
<img src="screenshots/codespaces2.png" width="300"/>


Walktrough:

https://docs.github.com/en/codespaces/developing-in-a-codespace/using-github-codespaces-in-visual-studio-code


#### Check needed packages are installed:
```sh
sh .devcontainer/check-installation.sh 
```

expected output:

```
Checking installations...
node is /usr/local/bin/node
node is installed with version: v18.16.0
npm is /usr/local/bin/npm
npm is installed with version: 9.5.1
python3 is /usr/bin/python3
python3 is installed with version: Python 3.9.2
pip3 is /usr/bin/pip3
pip3 is installed with version: pip 20.3.4 from /usr/lib/python3/dist-packages/pip (python 3.9)
gradle is /usr/bin/gradle
gradle is installed with version: 
------------------------------------------------------------
Gradle 4.4.1
------------------------------------------------------------
......
Done checking installations.
```

if you're missing any version, please contact your course administrator. 


### Building entire project with Docker (+ starting containers up)

#### Required first-time setup: configure MongoDB password via environment

Before running Docker Compose, you must define `MONGO_ROOT_PASSWORD` in a local `.env` file.

Step-by-step:

1. Open a terminal in the project root.
2. Copy the template file:
  ```sh
  cp .env.example .env
  ```
3. Open `.env` and set a strong password:
  ```env
  MONGO_ROOT_PASSWORD=your-strong-password-here
  ```
4. Save the file.
5. Start services:
  ```sh
  docker-compose up --build
  ```

Notes:
- `.env` is local-only and should not be committed.
- If teammates pull latest changes, each teammate must create their own `.env` once.

### Start existing containers (no rebuild of images)
```sh
docker-compose up
```

#### Spinning up a single service
```sh
docker-compose up [servicename]
```

#### Shutting down a service
```sh
docker-compose down [servicename]
```


## Development without using Docker-Compose

#### Running Node.js Activity Tracker
Before starting the service, create a local `.env` file from the provided `.env.example` template and replace `<YOUR_MONGO_PASSWORD>` with your MongoDB root password.

```sh
cd activity-tracking
npm install
nodemon server
```

#### Running Flask application
```sh
cd analytics
flask run -h localhost -p 5050
```

#### Running Java application
```sh
cd authservice
./gradlew clean build
./gradlew bootRun
```

```sh
cd health-service
./gradlew clean build
./gradlew bootRun
```

```sh
cd journal-service
./gradlew clean build
./gradlew bootRun
```

#### Start the Frontend 

```sh
cd frontend
npm install
npm start
```

#### spin up MongoDB without docker-compose:
```
docker run --name mongodb -d -p 27017:27017 -v mongodbdata:/data/db mongo:latest
```

### Connect to MongoDB

```
mongosh -u root -p "$MONGO_ROOT_PASSWORD" --authenticationDatabase admin --host localhost --port 27017
```

show registered activities:
```
db.exercises.find()
```

show registered users:
```
db.users.find()
```


## Deployment
The application is containerized using Docker and can be deployed on any platform that supports Docker containers. For AWS deployment, a GitHub Actions pipeline is configured for CI/CD.

## Monitoring with Prometheus and Grafana

### Overview
This project includes Prometheus and Grafana for performance monitoring and system metrics visualization. The setup runs entirely in Docker containers and connects to your local fitness app.

### Features
- **Node Exporter**: Collects system-level metrics (CPU, memory, disk usage, network)
- **Prometheus**: Time-series database that scrapes and stores metrics
- **Grafana**: Visualization dashboard for monitoring performance

### Quick Start

#### 1. Ensure Docker Desktop is installed
Download Docker Desktop from https://www.docker.com/products/docker-desktop/ if not already installed.

#### 2. Start the monitoring stack
Run the following command from the project root:
```sh
docker-compose up prometheus grafana node-exporter
```

Or start the entire application with monitoring:
```sh
docker-compose up
```

#### 3. Access the services
- **Prometheus UI**: http://localhost:9090
  - Browse collected metrics at http://localhost:9090/metrics
  - Query metrics using PromQL at http://localhost:9090/graph

- **Grafana Dashboard**: http://localhost:3000
  - Default username: `admin`
  - Default password: `admin123`
  - Add Prometheus as a data source (URL: http://prometheus:9090)

#### 4. View system metrics
Once Grafana is running:
1. Go to http://localhost:3000
2. Login with admin/admin123
3. Click the "+" icon and select "Create" → "Dashboard"
4. Add a new panel and query Node Exporter metrics (e.g., `node_cpu_seconds_total`, `node_memory_MemAvailable_bytes`)

### Configuration Files
- **docker-compose.yml**: Defines Prometheus, Grafana, and Node Exporter services
- **monitoring/prometheus/prometheus.yml**: Prometheus scrape configuration
  - Currently scrapes Node Exporter metrics every 15 seconds
  - Ready to be extended with application metrics from microservices

### Advanced: Adding Application Metrics
To track metrics from your microservices, you can:

1. **Node.js services** (activity-tracking): Install `prom-client` and expose metrics endpoint
2. **Python service** (analytics): Install `prometheus-client` and expose metrics endpoint
3. **Java service** (authservice): Add Spring Boot Actuator dependency to expose metrics
4. Update `monitoring/prometheus/prometheus.yml` to include scrape configs for each service (see commented examples in the file)

### Troubleshooting
- **Grafana won't start**: Check that port 3000 is not in use
- **Prometheus won't connect to Node Exporter**: Ensure all containers are on the same Docker network (`app-network`)
- **No metrics in Prometheus**: Wait 30+ seconds for the first scrape interval to complete

### Note
Before deploying to staging or production, ensure that the frontend hostname/domain is included in the allowed origins configuration of both the **health-service** and **journal-service**. Otherwise, browser requests may be blocked by CORS even if the services are running correctly.