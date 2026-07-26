FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Copy and install common-security
COPY libs/common-security /app/libs/common-security
WORKDIR /app/libs/common-security
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw install -DskipTests

# Build artwork-service
WORKDIR /app/apps/artwork-service
COPY apps/artwork-service/.mvn .mvn
COPY apps/artwork-service/mvnw apps/artwork-service/pom.xml ./
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw dependency:go-offline -B
COPY apps/artwork-service/src ./src
RUN sed -i 's/\r$//' mvnw && ./mvnw package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/apps/artwork-service/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]