# CMS vs Custom Admin Decision Log

**Project:** Sandra Armstrong (PROJ-309-SDB)  
**PROJ:** PROJ-8  
**Status:** Accepted  
**Last updated:** 2026-07-16

## Context

The RFP asked whether Sandra should manage content through a hosted CMS (Squarespace, Wix) or a custom-built admin experience tied to the capstone architecture.

## Decision

**Custom admin panel** for MVP — not Squarespace/Wix.

| Option | MVP choice | Reason |
|--------|------------|--------|
| **Custom admin view** | Selected | Structured commission intake, artwork CRUD, and workflows aligned to our Spring Boot + Next.js microservice architecture |
| Squarespace / Wix | Not selected | Does not support the commission form, admin inbox, and API-driven portfolio model defined in the MVP scope |

## Consequences

- Admin UI is built in `apps/frontend` (Sprint 3+) with JWT auth per [adr-auth.md](adr-auth.md)
- Portfolio images use Azure Blob Storage ([image-storage-plan.md](../devops/image-storage-plan.md))
- Sandra manages content through the custom admin — no third-party CMS subscription for MVP

## Client-facing write-up

Full Erin/Sandra FAQ and commission-storage recommendation:  
[`docs/client/custom-admin-and-commission-storage.md`](../client/custom-admin-and-commission-storage.md) (PROJ-215).

## Related

- [mvp-api-contract.md](../api/mvp-api-contract.md)
- [Client docs](../client/README.md)
- Business Canvas on [Google Drive](https://drive.google.com/drive/folders/16KGpjecI-UVDobFLTDII5H-uHSSBUa1y?usp=drive_link)
