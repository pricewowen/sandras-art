FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Copy and install common-security
COPY libs/common-security /app/libs/common-security
WORKDIR /app/libs/common-security
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw install -DskipTests

# Build auth-service
WORKDIR /app/apps/auth-service
COPY apps/auth-service/.mvn .mvn
COPY apps/auth-service/mvnw apps/auth-service/pom.xml ./
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw dependency:go-offline -B
COPY apps/auth-service/src ./src
RUN ./mvnw package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/apps/auth-service/target/*.jar app.jar
EXPOSE 8083
ENTRYPOINT ["java", "-jar", "app.jar"]