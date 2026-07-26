FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Copy and install common-security
COPY libs/common-security ./libs/common-security
WORKDIR /app/libs/common-security
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw install -DskipTests

# Build order-service
WORKDIR /app/apps/order-service
COPY apps/order-service/.mvn .mvn
COPY apps/order-service/mvnw apps/order-service/pom.xml ./
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw dependency:go-offline -B
COPY apps/order-service/src ./src
RUN sed -i 's/\r$//' mvnw && ./mvnw package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/apps/order-service/target/*.jar app.jar
EXPOSE 8084
ENTRYPOINT ["java", "-jar", "app.jar"]