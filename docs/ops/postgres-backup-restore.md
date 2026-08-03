# Prod PostgreSQL backup & restore runbook

**Server:** `sandras-art-prod-db` (Azure Database for PostgreSQL Flexible Server)  
**Resource group:** `sandras-art-prod-rg`  
**Databases:** `artwork_db`, `commission_db`, `auth_db`, `order_db`  
**Authors:** Jasmeen (Database) · Nikitha (Cloud / verify)  
**Last updated:** 2026-08-03  

> **Never** run a restore that points App Settings at a restored server, or `pg_restore --clean` into prod, without team agreement. Practice on **dev/staging** first (Section 4).

Related: [azure-resources.md](azure-resources.md) · [environment-urls.md](environment-urls.md) · [env-production.md](env-production.md)

---

## 1. Backup schedule

Azure Database for PostgreSQL Flexible Server performs **automatic** backups — no manual cron or scripts.

| Setting | Expected / documented value |
|---|---|
| Backup type | Automatic, server-managed |
| Retention period | 7 days (default) |
| Geo-redundant backup | Disabled |
| Backup scope | Entire server (all 4 databases together) |

Confirm live settings anytime:

```bash
az postgres flexible-server show \
  --resource-group sandras-art-prod-rg \
  --name sandras-art-prod-db \
  --query backup
```

### Optional: longer retention / geo-redundancy

Open decision for the team. Retention can be **7–35** days. Geo-redundancy often **cannot** be turned on after create on some tiers — verify before deciding.

```bash
az postgres flexible-server update \
  --resource-group sandras-art-prod-rg \
  --name sandras-art-prod-db \
  --backup-retention 35 \
  --geo-redundant-backup Enabled
```

Do **not** run the update command casually on prod until the team signs off (cost + possible tier limits).

---

## 2. Restore procedure (full server)

Flexible Server supports **point-in-time restore (PITR)**. It:

- Creates a **new** server (does **not** restore in place)
- Always restores the **entire** server (all databases) — not a single DB alone

### Earliest restore point

```bash
az postgres flexible-server show \
  --resource-group sandras-art-prod-rg \
  --name sandras-art-prod-db \
  --query backup.earliestRestoreDate
```

### Restore to a new server

```bash
az postgres flexible-server restore \
  --resource-group sandras-art-prod-rg \
  --name sandras-art-prod-db-restored \
  --source-server sandras-art-prod-db \
  --restore-time "2026-07-24T10:00:00Z"
```

Replace `--restore-time` with the desired UTC ISO 8601 timestamp.  
Original `sandras-art-prod-db` stays running and untouched.

**Cost:** the restored server bills like another Flexible Server until you delete it.

### After restore

```bash
az postgres flexible-server db list \
  --resource-group sandras-art-prod-rg \
  --server-name sandras-art-prod-db-restored \
  --output table
```

Then:

1. Recreate **firewall rules** (and confirm DB users) on the restored server if you will use it — these are **not** always carried over the way you expect. Check with `firewall-rule list` and `\du` in `psql`.
2. Choose one path:
   - **Promote** restored server → update App Service `SPRING_DATASOURCE_*` to the new FQDN, or
   - **Extract** one database with `pg_dump` / `pg_restore` into the original prod server (Section 3)

Admin login on this project’s servers has been **`psqladmin`**. Prefer **Azure Cloud Shell** (`psql` / `pg_dump` available) over a local Windows machine that may not have client tools.

---

## 3. Per-service restore notes

Recovering **one** service’s data without overwriting the other three:

1. Full-server restore → new instance (Section 2)
2. `pg_dump` only the affected DB from the restored server
3. `pg_restore` (or `psql`) into the matching DB on the **original** prod server

Use connection strings with `sslmode=require`. Example admin user: `psqladmin` (password from Portal reset / Key Vault — never commit).

### artwork-service (`artwork_db`)

```bash
pg_dump "host=sandras-art-prod-db-restored.postgres.database.azure.com port=5432 dbname=artwork_db user=psqladmin sslmode=require" -Fc -f artwork_db_restore.dump

pg_restore --clean --if-exists -d "host=sandras-art-prod-db.postgres.database.azure.com port=5432 dbname=artwork_db user=psqladmin sslmode=require" artwork_db_restore.dump
```

Only affects `artwork_db`.

### commission-service (`commission_db`)

```bash
pg_dump "host=sandras-art-prod-db-restored.postgres.database.azure.com port=5432 dbname=commission_db user=psqladmin sslmode=require" -Fc -f commission_db_restore.dump

pg_restore --clean --if-exists -d "host=sandras-art-prod-db.postgres.database.azure.com port=5432 dbname=commission_db user=psqladmin sslmode=require" commission_db_restore.dump
```

Only affects `commission_db`.

### auth-service (`auth_db`)

```bash
pg_dump "host=sandras-art-prod-db-restored.postgres.database.azure.com port=5432 dbname=auth_db user=psqladmin sslmode=require" -Fc -f auth_db_restore.dump

pg_restore --clean --if-exists -d "host=sandras-art-prod-db.postgres.database.azure.com port=5432 dbname=auth_db user=psqladmin sslmode=require" auth_db_restore.dump
```

**Caution:** credentials / sessions. Restoring can log users out or revert password/email changes made after the restore point. Coordinate before touching `auth_db`.

### order-service (`order_db`)

```bash
pg_dump "host=sandras-art-prod-db-restored.postgres.database.azure.com port=5432 dbname=order_db user=psqladmin sslmode=require" -Fc -f order_db_restore.dump

pg_restore --clean --if-exists -d "host=sandras-art-prod-db.postgres.database.azure.com port=5432 dbname=order_db user=psqladmin sslmode=require" order_db_restore.dump
```

**Caution:** orders after the restore point may disappear or reappear. Reconcile with Stripe / fulfillment before treating restored data as authoritative.

---

## 4. Testing this procedure (required before relying on it)

Validate on **non-prod** first — never a surprise prod restore for “just testing.”

| Step | Action | Result (fill in) |
|---|---|---|
| 1 | `az login` (Cloud Shell or laptop) | |
| 2 | Confirm prod backup settings (`az … show --query backup`) | retention / geo / earliestRestoreDate: |
| 3 | Identify non-prod server (`sandras-art-dev-db` or staging Flex Server) | name: |
| 4 | PITR restore to a throwaway name (e.g. `sandras-art-dev-db-restore-test`) | started / finished UTC: |
| 5 | Time full restore | minutes: |
| 6 | `az postgres flexible-server db list` on restored server | DBs present: |
| 7 | Cloud Shell: `pg_dump --version` vs server major version (expect **16**) | dump version / server version: |
| 8 | Optional: dump/restore **one** non-critical DB into another empty DB on the **same** restored server (not prod) | pass/fail: |
| 9 | Delete restore-test server when done | deleted Y/N: |

```bash
# Example: confirm tools in Cloud Shell
pg_dump --version
psql --version

# Example: restore practice against DEV (replace names after listing servers)
az postgres flexible-server list -g sandras-art-dev-rg -o table
az postgres flexible-server list -g sandras-art-staging-rg -o table
```

---

## 5. Open items for team review

- [ ] Confirm retention (**7 days**) and geo-redundancy (**disabled**) meet business requirements
- [ ] Confirm this runbook covers **4** databases (ticket may have said 3) — `order_db` included on purpose
- [ ] Assign an owner to **periodically test** restore (not only document it) — suggested: Database + Cloud together
- [ ] Confirm restored servers are **deleted after use** (or kept N days) to control student-subscription cost
- [ ] Record first successful non-prod timing in the table in Section 4

---

## Verification log (cloud)

| Date | Who | What checked | Outcome |
|---|---|---|---|
| 2026-08-03 | Nikitha | Azure CLI from laptop | **Blocked** — Entra refresh token expired; re-login required |
| 2026-08-03 | Nikitha | Local `psql` / `pg_dump` | **Not installed** — use Azure Cloud Shell for dump/restore steps |
| TBD | | Live `backup` query on `sandras-art-prod-db` | |
| TBD | | Non-prod PITR drill + timing | |
