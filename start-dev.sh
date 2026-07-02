#!/bin/bash
REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"

osascript -e "tell app \"Terminal\" to do script \"cd $REPO_ROOT/apps/auth-service && ./mvnw spring-boot:run\""
osascript -e "tell app \"Terminal\" to do script \"cd $REPO_ROOT/apps/artwork-service && ./mvnw spring-boot:run\""
osascript -e "tell app \"Terminal\" to do script \"cd $REPO_ROOT/apps/commission-service && ./mvnw spring-boot:run\""
osascript -e "tell app \"Terminal\" to do script \"cd $REPO_ROOT/apps/api-gateway && ./mvnw spring-boot:run\""

echo "Starting all 4 services..."
