FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Copy and install common-security
COPY libs/common-security ./libs/common-security
WORKDIR /app/libs/common-security
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw install -DskipTests

# Build api-gateway
WORKDIR /app/apps/api-gateway
COPY apps/api-gateway/.mvn .mvn
COPY apps/api-gateway/mvnw apps/api-gateway/pom.xml ./
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B
COPY apps/api-gateway/src ./src
RUN ./mvnw package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/apps/api-gateway/target/*.jar app.jar
EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]