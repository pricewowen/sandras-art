# Sandra's Art

Portfolio and commission website for Sandra Armstrong — handcrafted wood mosaic artist, Calgary AB.

**Capstone:** PROJ-309-SDB | **Team:** JASON | **Stack:** Next.js · Spring Boot · PostgreSQL · Azure

## Structure
```
sandras-art/
├── apps/
│   ├── frontend/          # Next.js (Azure Static Web App)
│   └── artwork-service/   # Spring Boot (Azure App Service :8080)
├── docs/
│   ├── api/               # mvp-api-contract.md, Postman
│   ├── architecture/      # C4 diagram, adr-auth.md
│   └── project/           # capstone-milestones.md
└── docker-compose.yml
```

## Quick Start

```bash
# 1. Database
docker-compose up -d

# 2. Backend
cd apps/artwork-service 
brew install maven
mvn wrapper:wrapper
./mvnw spring-boot:run

# 3. Frontend
cd apps/frontend 
npm install 
npm run dev
```

- Frontend: http://localhost:3000
- Backend:  http://localhost:8080
- Swagger:  http://localhost:8080/swagger-ui.html

## Docs
- [API Contract](docs/api/mvp-api-contract.md)
- [Auth ADR](docs/architecture/adr-auth.md)
- [C4 Diagram](docs/architecture/c4-diagram.png)
- [Milestones](docs/project/capstone-milestones.md)

## Docs
- [Capstone Milestones](docs/project/capstone-milestones.md)
- [API Contract](docs/api/mvp-api-contract.md)
- [NFR](docs/nfr.md)
- [Auth ADR](docs/architecture/adr-auth.md)
- [Postman Collection](docs/postman/Sandras-Art-MVP.postman_collection.json)

## Swagger UI (Local Development)

Once the backend is running, Swagger UI is available at:

- **Swagger UI:** http://localhost:8080/swagger-ui.html
- **OpenAPI JSON:** http://localhost:8080/api-docs

Powered by springdoc-openapi — auto-generates from Spring controllers.
