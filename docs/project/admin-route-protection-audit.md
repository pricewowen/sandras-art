# Admin Route Protection Audit

**Date:** 2026-07-09 (updated 2026-07-23)  
**Author:** Anagha  
**Related tickets:** PROJ-230, PROJ-231, PROJ-232, PROJ-227

Verified JWT is required on all admin endpoints across artwork, commission, and auth services.

## artwork-service

| Endpoint | Method | Access | JWT Required? |
|---|---|---|---|
| /artworks | GET | Public | No (intentional) |
| /artworks/{id} | GET | Public | No (intentional) |
| /artworks | POST | ADMIN / SUPER_ADMIN | ✅ Yes |
| /artworks/{id} | PUT | ADMIN / SUPER_ADMIN | ✅ Yes |
| /artworks/{id} | DELETE | ADMIN / SUPER_ADMIN | ✅ Yes |

## commission-service

| Endpoint | Method | Access | JWT Required? |
|---|---|---|---|
| /commissions | POST | Public (guest submission) | No (intentional) |
| /commissions | GET | ADMIN / SUPER_ADMIN | ✅ Yes |
| /commissions/{id} | GET | ADMIN / SUPER_ADMIN | ✅ Yes |
| /commissions/{id}/offer | POST | ADMIN / SUPER_ADMIN | ✅ Yes |
| /commissions/{id}/status | PATCH | ADMIN / SUPER_ADMIN | ✅ Yes |

> No `POST /commissions/{id}/reply`. Admin reply text is sent only via offer or status (decline).

## auth-service

| Endpoint | Method | Access | JWT Required? |
|---|---|---|---|
| /auth/login | POST | Public | No (intentional) |

## api-gateway

- Gateway does **not** validate JWTs; each downstream service enforces auth.
- `DenyInternalPathsFilter` returns **404** for `/api/v1/orders/internal` and `/api/v1/auth/internal/**` so those stay service-to-service only.

## Result

All admin-only endpoints across services correctly require a valid JWT. Soft-disabled accounts are rejected on subsequent requests via live `enabled` checks.

## Gap — RESOLVED

Initially flagged that ADMIN and SUPER_ADMIN have identical permissions on artwork-service and commission-service. PM confirmed this is expected — role distinction is only meant to apply to `/admin/users` (super-admin user management).

Since then, this has been built by Sherry across two related tickets:
- **Super admin role and JWT role claims** — adds the `role` claim to JWTs and enforces it via `libs/common-security`
- **Super admin user management API** — the actual `/admin/users` endpoints (`AdminController.java`, `AdminService.java`) that require `SUPER_ADMIN` specifically

## 403-for-wrong-role

Code-level check confirmed — `/admin/users/**` requires `hasRole("SUPER_ADMIN")` in `SecurityConfig.java`, with a dedicated 403 "Forbidden — insufficient role" handler. Not yet live-tested end-to-end with a real non-SUPER_ADMIN token; recommend a follow-up Postman test before marking this fully verified.

## Frontend route guard (2026-07-23)

`apps/frontend/src/proxy.ts` redirects unauthenticated users away from `/account` and `/admin` based on a decode-only role peek of the auth cookie (UX only — APIs still enforce JWT on the gateway).