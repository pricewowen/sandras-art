# Cleanup comment pass (playbook)

How to run a thorough in-code comment cleanup so the app is easier to follow. Use this doc again whenever comments have gone stale after a big feature push.

## Goal

Explain harder logic and how data moves through the system. Add as many simple one-line comments as each code file needs. Do not refactor. Do not change behavior. Do not use bulk scripts that spray identical comments.

## When to run

- After a large integration (new service, auth, payments, admin CMS)
- Before handoff or a technical review
- When teammates say they cannot follow data flow from UI to DB

## In scope / out of scope

**In scope:** application code only (for this repo: frontend `src` TS/TSX, each microservice Java, `libs/common-security`, gateway routing properties).

**Out of scope:** markdown docs (except updating this playbook if rules change), images, `public/` assets, Postman, build output, `node_modules`, and **Flyway `V*.sql` migrations**. Never edit or delete applied migrations (checksums break on teammate and Azure DBs). Schema comments belong in a **new** versioned migration or in service docs, not in existing `V*.sql` files.

## Comment rules (keep these stable)

1. Many one-line comments per file as needed (not one comment per file)
2. Write comments as normal sentences with periods and commas
3. Be thorough, not stingy. If a line takes a second look, comment it
4. Prefer why, meaning of a value, or where data goes next
5. Simple wording a junior teammate can follow
6. Ports like `:8082` and names like `artwork-service` are fine in comments
7. Do not use arrows or diagram-style step chains in comments
8. Prefer "then", "goes to", and "becomes" over symbols
9. No em dashes in comments
10. No semicolons inside comments
11. Do not narrate pure noise (`// increment i`) unless the reason is surprising
12. Preserve good existing comments. Fix style only when editing nearby
13. No runtime or structural changes in the same pass

## Data flow to emphasize

Always comment the handoffs, not only local math:

UI form, then validation, then mapper, then API client, then gateway, then controller, then service, then DB, blob, Stripe, email, or JWT.

Call out soft-fail vs throw, role checks, query params that change which service data returns, and internal service-to-service calls (example: artwork webhook calls order-service).

## How to execute (repeatable method)

1. Inventory code files by area and count them
2. Split into small chunks (core data layer first, then feature UI, then each backend service)
3. For each chunk, open every file, read it, add comments generously
4. Use subagents with a fixed prompt (style rules + file list + no refactor). Do not generate a script that rewrites the tree
5. After each chunk, spot-check for em dashes, semicolons in comments, and under-commenting
6. Finish with a consistency pass and one vertical slice (example: shop purchase end to end)

## Subagent prompt checklist

Give every worker:

- Exact file paths for this chunk
- The comment rules above
- "Many one-liners per file as needed. Thorough, not stingy."
- "Read the whole file. Do not refactor. Do not skip a code file because it looks simple."
- Ask for a short report: files touched, rough comment density, unclear spots

## Sandra's Art defaults (this repo)

Adjust paths if the monorepo layout changes. Typical chunks:

1. Frontend API, auth, types, soft fetch
2. Mappers, catalog, browse
3. Validation and remaining lib
4. Hooks
5. Auth UI and pages
6. Browse, shop, portfolio, home
7. Commission, checkout, account
8. Admin UI and pages
9. Remaining frontend code
10. `common-security` JWT
11. API gateway routing
12–13. Artwork service
14. Commission service
15–16. Auth service
17. Order service
18. Consistency review, then tests (do not open existing Flyway `V*.sql` files)

## Definition of done (any future run)

- Every in-scope code file was opened and thoroughly commented
- Data hops are explained in place
- New comments follow the style rules
- No behavior changes landed with the pass
- Chunk reports (or a short summary) exist so coverage is clear

## Anti-patterns

- One comment per file and calling it done
- Bulk regex or Python injectors
- Commenting only "complex" files and skipping UI or DTOs
- Mixing refactors into the comment pass
- Editing unrelated docs or assets
