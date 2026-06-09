FROM gradle:8.2.1-jdk17 AS build

WORKDIR /home/gradle/src

COPY build.gradle.kts settings.gradle.kts ./
COPY src ./src

RUN gradle bootJar --no-daemon

FROM eclipse-temurin:17-jre-jammy

EXPOSE 8082

COPY --from=build /home/gradle/src/build/libs/*.jar /app/journal-service.jar

CMD ["java", "-jar", "/app/journal-service.jar"]
