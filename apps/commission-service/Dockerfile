FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Copy and install common-security
COPY libs/common-security /app/libs/common-security
WORKDIR /app/libs/common-security
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw install -DskipTests

# Build commission-service
WORKDIR /app/apps/commission-service
COPY apps/commission-service/.mvn .mvn
COPY apps/commission-service/mvnw apps/commission-service/pom.xml ./
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw dependency:go-offline -B
COPY apps/commission-service/src ./src
RUN sed -i 's/\r$//' mvnw && ./mvnw package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/apps/commission-service/target/*.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]