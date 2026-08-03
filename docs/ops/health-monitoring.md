# Dev Health Monitoring and Alert Checklist



## Overview

This document covers health monitoring and alerting for the Sandra Armstrong dev environment. It includes service health check endpoints, Azure monitoring setup, and an alert checklist for CPU, memory and logs.

---

## Service Health Checks

#### Local Development

| Service | Health URL | Expected Response |
|---|---|---|
| API Gateway | http://localhost:8082/api/v1/health | `{"status":"UP"}` |
| Artwork Service | http://localhost:8080/api/v1/health | `{"status":"UP"}` |
| Commission Service | http://localhost:8081/api/v1/health | `{"status":"UP"}` |
| Auth Service | http://localhost:8083/api/v1/health | `{"status":"UP"}` |
| Order Service | http://localhost:8084/api/v1/health | `{"status":"UP"}` |

#### Azure Dev Environment (via Gateway)

| Service | Health URL |
|---|---|
| Gateway | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1/health |
| Artwork | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1/artworks |
| Commission | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1/commissions |
| Auth | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1/auth |

#### Azure Production (via Gateway)

| Service | Health URL |
|---|---|
| Gateway | https://sandras-art-prod-gateway-csepf3dcbfh5e4au.canadacentral-01.azurewebsites.net/api/v1/health |
| Artwork list | …/api/v1/artworks |

Prefer prod for go-live smoke when long-lived **dev** DB connectivity is flaky. Full URL list: [environment-urls.md](environment-urls.md).

#### Health Check Status Codes

| Status Code | Meaning | Action |
|---|---|---|
| 200 | Service is healthy | No action needed |
| 404 | Wrong URL | Check service URL |
| 500 | Internal server error | Check logs |
| 502/503 | Upstream service down | Check backend services |
| 504 | Gateway timeout | Check database connection |

---

## How to Check Logs

#### Azure Portal Log Stream

1. Go to `portal.azure.com`
2. Navigate to the App Service
3. Click **Log stream** in left menu
4. Logs stream in real time

#### Common Log Errors and Fixes

| Error | Cause | Fix |
|---|---|---|
| `Cannot find module server.js` | Wrong startup command | Set: `node /home/site/wwwroot/standalone/server.js` |
| `FATAL: database does not exist` | DB not created | Create database in PostgreSQL |
| `Could not resolve placeholder` | Missing env variable | Add to App Service environment variables |
| `Connection refused` | Service not running | Start the service |
| `ClassNotFoundException` | common-security not installed | Run `mvnw install` on common-security |

---

## Azure Monitoring Setup

#### How to Check CPU and Memory

1. Go to `portal.azure.com`
2. Click on any App Service
3. Click **Metrics** in left menu
4. Select:
   - **CPU Percentage** — keep below 80%
   - **Memory Percentage** — keep below 80%
   - **Http 5xx** — should be 0
   - **Response Time** — should be under 2 seconds

---

## Alert Checklist

#### CPU Alerts

- [ ] CPU stays below 80% during normal operation
- [ ] If CPU stays above 90% for 5+ minutes — restart App Service
- [ ] Consider upgrading B1 to B2 if CPU consistently high

#### Memory Alerts

- [ ] Memory stays below 80% during normal operation
- [ ] Java services use more memory than Node.js — expected
- [ ] Restart App Service if memory reaches 95%

#### Log Monitoring

- [ ] Check Log stream after every deployment
- [ ] No ERROR level logs during normal operation
- [ ] 504 errors indicate database connection issues
- [ ] 500 errors indicate application errors

#### Deployment Alerts

- [ ] GitHub Actions deployment completes successfully
- [ ] All services show green in GitHub Actions
- [ ] After deployment verify health endpoints return 200
- [ ] Check Azure Portal Deployment Center for failed deployments

#### Database Alerts

- [ ] PostgreSQL container is running (`docker ps`)
- [ ] All databases exist (artwork_db, commission_db, auth_db, order_db)
- [ ] Flyway migrations run successfully on startup
- [ ] No Flyway checksum errors in logs

#### Blob Storage Alerts

- [ ] `artworks` container is publicly accessible
- [ ] `references` container exists for commission images
- [ ] Image URLs load correctly in browser
- [ ] Storage account `sandraartdevstorage` is active

---

## How to Set Up Azure Budget Alerts

1. Go to `portal.azure.com`
2. Search **Cost Management**
3. Click **Budgets** → **+ Add**
4. Set budget: **$80 CAD/month**
5. Add alert at **80%** — early warning
6. Add alert at **100%** — at limit
7. Enter team email for notifications

---

## Daily Health Check

```bash
# 1. Check Docker is running
docker ps

# 2. Check PostgreSQL is healthy
docker exec -it sandra_art_db_postgres psql -U sandra_admin -d postgres -c "\l"

# 3. Check Azure frontend is up
# Open in browser:
# https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net
```

---

## Related Documents

- [environment-urls.md](environment-urls.md)
- [env-production.md](env-production.md)
- [azure-resources.md](azure-resources.md)

---

