# ADR-001: Admin Authentication Approach

**Project:** Capstone Project - Sandra Armstrong (PROJ-3)  
**Status:** Accepted  
**Deciders:** Owen Price, Shiyun Li  
**Date:** 2026-05-22  
**PROJ:** PROJ-31

> **Current implementation (2026-08-03):** Custom JWT remains the choice. Roles are `CUSTOMER`, `ADMIN`, and `SUPER_ADMIN`. The browser never stores a JS-readable token. Next.js `/api/auth/*` sets an HttpOnly `jwt` cookie; `/api/v1/*` attaches `Authorization: Bearer` when proxying to the gateway. `src/proxy.ts` peeks the role claim (decode-only) for `/account` and `/admin` redirects. Live enabled checks still use `GET /api/auth/session` then gateway `/auth/me`. Cryptographic JWT verify stays on microservices. Postman still uses the gateway Bearer flow. See [httponly-bff.md](../ops/httponly-bff.md).

---

## Context

Sandra Armstrong requires an authenticated desk for staff to manage artwork listings, commission requests, orders, and studio settings, plus a customer account area for commissions and shop orders. Roles are `CUSTOMER`, `ADMIN`, and `SUPER_ADMIN`.

The system is deployed on Azure using a Next.js frontend and Spring Boot microservices backend. JWT covers both staff and customers. Entra ID remains an optional upgrade path if enterprise identity is needed later.

---

## Decision drivers

- Sandra is the only admin — no multi-user or role management needed
- System is deployed on Azure (Azure-native solutions are viable)
- Team has limited time; implementation complexity must be low
- No existing Microsoft 365 or organisational identity infrastructure
- Decision only — no implementation in Sprint 1

---

## Options considered

### Option A: Custom JWT (JSON Web Token)

The backend issues a signed JWT on successful login. The frontend stores the token and attaches it to every request via the `Authorization: Bearer` header. A Spring Security filter validates the token on protected routes.

**Pros**

- Stateless — no server-side session storage required
- No external service dependency or Azure configuration
- Standard REST API pattern; easy to test in Postman
- Full control over token structure, expiry, and claims
- Low implementation complexity for a single-admin system

**Cons**

- Token cannot be actively revoked once issued (requires a blacklist for logout)
- Responsibility for secure token generation and storage falls on the team
- No built-in MFA or advanced access controls

### Option B: Microsoft Entra ID (formerly Azure Active Directory)

Sandra logs in via a Microsoft account. The backend validates access tokens issued by Azure Entra using OAuth 2.0 / OIDC. Azure handles identity, session management, and MFA.

**Pros**

- Enterprise-grade security: MFA, conditional access, audit logs
- Native Azure integration — fits the deployment environment
- No custom auth logic to maintain
- Scales easily if more admin users are added in future

**Cons**

- Requires an Azure Active Directory tenant and app registration setup
- Sandra needs a Microsoft account or organisational identity
- Significant configuration overhead for a single-admin use case
- Adds an external service dependency that increases complexity
- Overkill for the current MVP scope

---

## Decision

**Chosen: Option A — Custom JWT**

JWT is selected as the authentication approach for the admin panel MVP.

Given that Sandra is the sole administrator and the project is within a time-constrained capstone sprint, the overhead of configuring Microsoft Entra ID is not justified. JWT provides sufficient security for this use case, integrates cleanly with the Spring Boot microservices architecture, and keeps the implementation straightforward.

Microsoft Entra ID remains a valid upgrade path if the project scales to multiple admin users or requires enterprise identity features post-MVP.

---

## Consequences

**Positive**

- Simple implementation with no external service dependency
- Consistent with the existing API design (`POST /api/v1/auth/login`)
- Fully testable via Postman using the Bearer token flow

**Negative / risks**

- Soft-disable is enforced on each request (live `enabled` check); full logout/blacklist of unexpired tokens is still optional
- Team is responsible for secure secret management (`JWT_SECRET` in environment variables)
- No MFA out of the box — acceptable for MVP, revisit if required post-launch

---

## Implementation notes

- **Service:** `apps/auth-service` — `POST /api/v1/auth/login` (public via gateway)
- **Library:** `libs/common-security` — `JwtTokenService` (sign), `JwtValidator` + `JwtAuthFilter` (validate in artwork + commission)
- Token expiry: 24 hours
- Secret: `JWT_SECRET` in root `.env` / Azure Key Vault — same value for sign and validate in MVP
- Protected routes: `GET /commissions`, future admin CRUD on artworks
- Logout: client discards token; server-side blacklist optional for MVP

---

## Implementation status (2026-07-23)

The original ADR chose JWT for a single-admin MVP. The same JWT approach now covers the expanded auth surface without changing the decision:

| Area | Status |
|------|--------|
| Roles | JWT + login response include `role`: `ADMIN`, `SUPER_ADMIN`, `CUSTOMER` |
| Register | `POST /auth/register` — customer self-registration (409 on duplicate email) |
| Login | Shared `POST /auth/login` for admin and customer |
| Password reset | `POST /auth/forgot-password`, `POST /auth/reset-password` (token ~1 hour; Flyway V9+) |
| Email normalization | `normalizeEmail` (trim + lowercase) on register, login, forgot-password |
| Sign-up terms | Frontend `acceptedTerms` only — not in `RegisterRequest` |
| Super admin | `/admin/users` and `/admin/customers` CRUD/soft-delete — implemented |
| Soft-disable enforcement | Soft-deleted / disabled accounts: `JwtAuthFilter` re-checks `enabled` via auth DB (auth-service) or `GET /auth/internal/account-status` (other services). Peer services cache account-status for ~30s, so a just-disabled account may still pass JWT checks briefly until the cache expires. |
| Gateway | `DenyInternalPathsFilter` blocks public `/api/v1/auth/internal/**` and `/api/v1/orders/internal` |
| Frontend | `src/proxy.ts` peeks the HttpOnly cookie role claim (decode-only) and redirects for `/account` and `/admin`. Gateway Bearer + `/auth/me` remain the cryptographic gates. |
| Flyway | Auth migrations through current seed scripts (`auth_db`: `admin`, `customer`, `password_reset_tokens`) |
| Default admin (dev) | `admin@sandrasart.ca` (password in Flyway seeds only — not documented in markdown) |

---

## Links

- `docs/api/contract.md` — Auth endpoints via gateway (`POST /api/v1/auth/login`, register, reset)
- [auth-service.md](../ops/auth-service.md) — Auth service layout
- [c4.svg](c4.svg) — Architecture diagram (see [scope.md](scope.md) for implemented vs aspirational)
- PROJ-31 — Jira story

---

*ADR-001 · Last updated: 2026-08-03 · Author: Shiyun Li*
