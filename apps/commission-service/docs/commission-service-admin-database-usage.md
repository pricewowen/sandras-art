# Commission Service Admin Database Usage

## Overview

The commission-service database supports the admin inbox workflow.

Admins use the commission inbox to:

- View submitted commission requests
- Review request details
- Reply to customers
- Update commission status

The admin workflow is backed by the `commission_requests` table in the `commission_db` database.

---

## Commission Database

**Database**

`commission_db`

**Main admin table**

`commission_requests`

---

## Commission Requests Table

The `commission_requests` table stores all customer commission submissions and admin review information.

| Column | Type | Admin Usage |
|---------|------|-------------|
| id | BIGSERIAL | Unique commission request identifier |
| first_name | VARCHAR(100) | Customer first name |
| last_name | VARCHAR(100) | Customer last name |
| email | VARCHAR(254) | Customer email used for replies |
| phone | VARCHAR(20) | Customer contact number |
| city | VARCHAR(100) | Customer location |
| piece_type | VARCHAR(100) | Requested artwork type |
| dimensions | VARCHAR(100) | Requested artwork size |
| height | NUMERIC(10,2) | Requested height |
| width | NUMERIC(10,2) | Requested width |
| length | NUMERIC(10,2) | Requested length |
| color_preferences | TEXT | Customer colour preferences |
| style_preferences | TEXT | Customer style preferences |
| timeline | VARCHAR(100) | Requested completion timeline |
| start_date | DATE | Requested project start date |
| end_date | DATE | Requested project completion date |
| budget_range | VARCHAR(50) | Customer budget |
| description | TEXT | Commission details |
| additional_notes | TEXT | Extra customer information |
| status | VARCHAR(20) | Admin workflow status |
| admin_reply | TEXT | Admin response sent to the customer |
| date_created | TIMESTAMP | Date the commission request was submitted |
| date_updated | TIMESTAMP | Date the commission request was last updated |

---

## Admin Inbox Flow

The admin inbox retrieves commission requests from the `commission_requests` table.

The inbox supports:

- Viewing all commission requests.
- Filtering requests by status.
- Displaying the newest requests first.
- Viewing the latest updates using timestamps.

Example query:

```sql
SELECT *
FROM commission_requests
WHERE status = 'New'
ORDER BY date_created DESC;
```

---

## Commission Status Workflow

The commission review process uses four status values:

- New
- Awaiting Payment
- In Progress
- Closed

Typical workflow:

1. Customer submits a commission request.
    - Status = **New**

2. Admin reviews the request and may send a reply while still **New**.

3. Admin either:
    - Sends an exact CAD **offer** → **Awaiting Payment**
    - Declines the request → **Closed**

4. Customer pays the full offer amount.
    - Status = **In Progress** (`paid_at` set)

---

## Admin messages (offer / decline)

There is **no** `POST /commissions/{id}/reply`. Admin message text is set only via:

- `POST /commissions/{id}/offer` (accept with CAD amount + message)
- `PATCH /commissions/{id}/status` with Reject (decline message)

Those updates set `admin_reply` and `date_updated`.

---

## Admin Database Indexes

Two indexes support admin inbox queries.

### V2 – Status Index

```sql
CREATE INDEX IF NOT EXISTS idx_commission_requests_status
    ON commission_requests (status);
```

Purpose:

- Improves filtering commission requests by status.

Example:

```sql
SELECT *
FROM commission_requests
WHERE status = 'New';
```

---

### V5 – Status and Date Index

```sql
CREATE INDEX IF NOT EXISTS idx_commission_requests_status_date_created
    ON commission_requests (status, date_created DESC);
```

Purpose:

- Improves queries that filter by status and display the newest commission requests first.

Example:

```sql
SELECT *
FROM commission_requests
WHERE status = 'New'
ORDER BY date_created DESC;
```

---

## Admin-Related Migrations

| Migration | Purpose |
|-----------|---------|
| V1 | Creates the `commission_requests` table |
| V2 | Adds the `status` workflow, `admin_reply` column, and status index |
| V3 | Adds optional dimensions, scheduling, and additional notes fields |
| V4 | Seeds sample commission requests for development |
| V5 | Adds a composite index for admin inbox filtering and sorting |

---

## Seed Data

Development seed data is provided in **V4**.

The seeded commission requests allow developers to test:

- Admin inbox display
- Status updates
- Customer replies
- Filtering by status
- Sorting by newest requests

Example seeded customers include:

- Sarah Thompson
- Michael Reyes
- Dana Williams

These records provide consistent sample data for demonstrating and testing the commission administration features.