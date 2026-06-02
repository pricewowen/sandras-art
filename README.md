# Sandra's Art

Portfolio and commission website for Sandra Armstrong — handcrafted wood mosaic artist, Calgary AB.

**Capstone:** PROJ-309-SDB | **Team:** JASON | **Stack:** Next.js · Spring Boot · PostgreSQL · Azure

## Structure
## Quick Start

```bash
# 1. Database
docker-compose up -d

# 2. Backend
cd apps/backend
mvn wrapper:wrapper
./mvnw spring-boot:run

# 3. Frontend
cd apps/frontend
npm install
npm run dev
```

- Frontend: http://localhost:3000
- Backend:  http://localhost:8080/api/v1
- Swagger:  http://localhost:8080/api/v1/swagger-ui.html

## Docs

- [API Contract](docs/api/mvp-api-contract.md)
- [NFR](docs/nfr.md)
- [Auth ADR](docs/architecture/adr-auth.md)
- [Milestones](docs/project/capstone-milestones.md)
- [Postman Collection](docs/postman/Sandras-Art-MVP.postman_collection.json)

## Swagger UI (Local Development)

Once the backend is running, Swagger UI is available at:

- **Swagger UI:** http://localhost:8080/api/v1/swagger-ui.html
- **OpenAPI JSON:** http://localhost:8080/api/v1/api-docs

Powered by springdoc-openapi — auto-generates from Spring controllers.
