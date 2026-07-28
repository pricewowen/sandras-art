# Dead code cleanup pass (playbook)

How to run a proven-unused cleanup so the repo stays lean after big merges. Use this again whenever stubs and dead exports pile up.

## Goal

Remove code and config that nothing calls anymore. Do not change product behavior. Do not remove intentional local or CI stubs. Do not mix schema migrations or shared-lib refactors into this pass.

## When to run

- After a large integration (auth, payments, admin CMS, Instagram)
- Before handoff or a technical review
- When Knip or IDE unused inspections show a growing list

## Rules (keep these stable)

1. Proven unused only. Zero callers before delete
2. Keep intentional stubs (examples: LoggingPaymentAdapter when Stripe key is blank, NoOpBlobStorageService when Azure is off)
3. Keep data parsers until DB rows are known clean
4. Separate from feature work and from comment-only passes
5. Tool then human review. Do not auto-delete blindly
6. Small chunks. Empty dirs and unused exports first, then dead props, then stale docs

## Frontend method

1. From `apps/frontend`, run `npx knip --production`
2. Reconcile the report with a manual call-site search
3. Delete empty scaffolding dirs and scaffold tests
4. Remove unused exports confirmed by both Knip and grep
5. Run `npm run typecheck`

## Backend method

1. Search for TODO comments that mark unused methods
2. Grep for call sites across `src/main` and `src/test`
3. Remove only methods, classes, and property keys with zero readers
4. Leave payment and blob adapters that are wired by `@Conditional*` or config beans
5. Run the affected service tests (`mvnw verify` or the service module tests)

## Typical chunk order

1. Empty dirs and scaffold files
2. Unused frontend exports
3. Unused Java methods and exception types
4. Dead `application.properties` keys (unread CORS on microservices, unused connection-string aliases)
5. Stale docs that still describe stubs as the only path

## Out of scope for this pass

- Extracting shared `ApiResponse` into `libs/`
- Dropping unused DB columns via new Flyway versions
- Category slug string unification
- Adding Knip to CI (follow-up after the baseline is clean)

## Definition of done

- Proven-unused exports, methods, props, and empty scaffolding are gone
- Intentional stubs and transitional parsers remain
- Docs match shipped behavior for Instagram, checkout, account history, and sign-in
- Typecheck and relevant backend tests pass
