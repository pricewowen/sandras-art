# Admin Route Protection Audit

**Date:** 2026-07-09 (updated 2026-07-16)  
**Author:** Anagha  
**Related tickets:** PROJ-230, PROJ-231, PROJ-232, PROJ-227

Verified JWT is required on all admin endpoints across artwork, commission, and auth services.

## artwork-service

| Endpoint | Method | Access | JWT Required? |
|---|---|---|---|
| /artworks | GET | Public | No (intentional) |
| /artworks/{id} | GET | Public | No (intentional) |
| /artworks | POST | Admin | ✅ Yes |
| /artworks/{id} | PUT | Admin | ✅ Yes |
| /artworks/{id} | DELETE | Admin | ✅ Yes |

## commission-service

| Endpoint | Method | Access | JWT Required? |
|---|---|---|---|
| /commissions | POST | Public (guest submission) | No (intentional) |
| /commissions | GET | Admin | ✅ Yes |
| /commissions/{id} | GET | Admin | ✅ Yes |
| /commissions/{id}/reply | POST | Admin | ✅ Yes |
| /commissions/{id}/status | PATCH | Admin | ✅ Yes |

## auth-service

| Endpoint | Method | Access | JWT Required? |
|---|---|---|---|
| /auth/login | POST | Public | No (intentional) |

## api-gateway

- No SecurityConfig or JWT check exists in api-gateway itself.
- Gateway is a pure router (forwards requests based on path prefix only).
- JWT enforcement happens entirely at each downstream service — a valid architecture pattern (auth at the service layer), not a bug.

## Result

All admin-only endpoints across all 3 services correctly require a valid JWT. No unprotected admin routes found.

## Gap — RESOLVED

Initially flagged that ADMIN and SUPER_ADMIN have identical permissions on artwork-service and commission-service. PM confirmed this is expected — role distinction is only meant to apply to `/admin/users` (super-admin user management).

Since then, this has been built by Sherry across two related tickets:
- **Super admin role and JWT role claims** — adds the `role` claim to JWTs and enforces it via `libs/common-security`
- **Super admin user management API** — the actual `/admin/users` endpoints (`AdminController.java`, `AdminService.java`) that require `SUPER_ADMIN` specifically

## 403-for-wrong-role

Code-level check confirmed — `/admin/users/**` requires `hasRole("SUPER_ADMIN")` in `SecurityConfig.java`, with a dedicated 403 "Forbidden — insufficient role" handler. Not yet live-tested end-to-end with a real non-SUPER_ADMIN token; recommend a follow-up Postman test before marking this fully verified.