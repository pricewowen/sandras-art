# Artwork service structure (`apps/artwork-service`)

Scaffold-only Spring Boot service location (no `pom.xml` yet).

**Team role:** Backend (API) - Owen, Shiyun  
**Related Jira:** PROJ-41, PROJ-42, PROJ-43

## Package layout (`com.sandrasart`)

- `controller/` - REST endpoints (`/api/v1/...`)
- `dto/` - request and response objects
- `entity/` - JPA entities
- `repository/` - data access
- `service/` - business logic

`src/main/resources/` will hold `application.yml` and Flyway migrations later.
