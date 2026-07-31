# Build from repo root:
#   docker build -f apps/auth-service/Dockerfile -t sandras-art-auth:local .
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /workspace

COPY libs/common-security libs/common-security
COPY apps/auth-service apps/auth-service

RUN mvn -q -f libs/common-security/pom.xml -DskipTests install \
 && mvn -q -f apps/auth-service/pom.xml -DskipTests package \
 && mv apps/auth-service/target/auth-service-*.jar /workspace/app.jar

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring
COPY --from=build /workspace/app.jar /app/app.jar
ENV PORT=8080
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
