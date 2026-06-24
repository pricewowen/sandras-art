#!/bin/bash
cd /Users/sherry/Downloads/sandras-art

osascript -e 'tell app "Terminal" to do script "cd /Users/sherry/Downloads/sandras-art/apps/auth-service && ./mvnw spring-boot:run"'
osascript -e 'tell app "Terminal" to do script "cd /Users/sherry/Downloads/sandras-art/apps/artwork-service && ./mvnw spring-boot:run"'
osascript -e 'tell app "Terminal" to do script "cd /Users/sherry/Downloads/sandras-art/apps/commission-service && ./mvnw spring-boot:run"'
osascript -e 'tell app "Terminal" to do script "cd /Users/sherry/Downloads/sandras-art/apps/api-gateway && ./mvnw spring-boot:run"'

echo "Starting all 4 services..."
