FROM gradle:7.2-jdk8 AS build

WORKDIR /home/gradle/src

COPY build.gradle.kts .
COPY settings.gradle.kts .
COPY src ./src

RUN gradle bootJar --no-daemon

FROM eclipse-temurin:8-jre-ubi9-minimal

EXPOSE 8083

COPY --from=build /home/gradle/src/build/libs/*.jar /app/healthservice.jar

CMD ["java", "-jar", "/app/healthservice.jar"]