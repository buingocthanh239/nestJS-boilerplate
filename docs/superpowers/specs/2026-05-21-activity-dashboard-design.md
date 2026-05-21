# Activity Dashboard — Design Spec

**Date:** 2026-05-21  
**Status:** Approved → Implementation

---

## Problem

Build a User Activity Dashboard for a B2B SaaS analytics platform (~50K users, 2M records, PostgreSQL 15) that shows: top users by activity, trends over time, feature usage breakdown, and session drill-down.

Key query requirement: Top 10 users by activity count in the last 30 days, including user info, total count, most recent timestamp, full action breakdown, and top 3 actions per user.

---

## Approach: Partitioned Event Store + Summary Tables

**Why chosen over alternatives:**
- Fully normalized OLTP → too slow for aggregation queries at scale
- Summary-only → loses drill-down capability into raw events
- **Partitioned hybrid** → partition pruning for date-range queries on `activity_events`, summary table for trend/leaderboard queries that don't need action-level detail

---

## Data Model

### Tenant Layer

**`organizations`** — tenant root, RLS anchor  
**`app_users`** — belongs to org; separate from auth user identity  
**`features`** — dynamic feature registry (key unique, not per-org)

### Activity Layer

**`user_sessions`** — auth-based (started_at / ended_at tied to token lifecycle); `org_id` denormalized to avoid join on every filter

**`activity_events`** — PARTITIONED BY RANGE(occurred_at) monthly  
- `org_id`, `user_id` denormalized for query performance and RLS  
- `metadata jsonb` for drill-down detail  
- Partition key: `occurred_at`

### Aggregation Layer

**`activity_daily_summary`** — pre-computed per (org, user, feature, date)  
- Upserted by background job after writes  
- UNIQUE (org_id, user_id, feature_id, summary_date)  
- Powers trend and leaderboard queries that don't need action-level breakdown

---

## Key Query: Top 10 Users by Activity (Last 30 Days)

Uses CTEs against `activity_events` (not summary) because action-level breakdown requires raw event data:

```sql
WITH user_totals AS (
  SELECT user_id, COUNT(*) AS total_count, MAX(occurred_at) AS last_activity_at
  FROM activity_events
  WHERE org_id = :orgId AND occurred_at >= NOW() - INTERVAL '30 days'
  GROUP BY user_id ORDER BY total_count DESC LIMIT 10
),
action_stats AS (
  SELECT ae.user_id, ae.action, COUNT(*) AS action_count,
    RANK() OVER (PARTITION BY ae.user_id ORDER BY COUNT(*) DESC) AS rnk
  FROM activity_events ae
  INNER JOIN user_totals ut ON ae.user_id = ut.user_id
  WHERE ae.org_id = :orgId AND ae.occurred_at >= NOW() - INTERVAL '30 days'
  GROUP BY ae.user_id, ae.action
)
SELECT u.id, u.email, u.display_name,
  ut.total_count, ut.last_activity_at,
  JSON_AGG(JSON_BUILD_OBJECT('action', ast.action, 'count', ast.action_count) ORDER BY ast.action_count DESC) AS action_breakdown,
  JSON_AGG(...) FILTER (WHERE ast.rnk <= 3) AS top_actions
FROM user_totals ut
JOIN app_users u ON u.id = ut.user_id
LEFT JOIN action_stats ast ON ast.user_id = ut.user_id
GROUP BY u.id, u.email, u.display_name, ut.total_count, ut.last_activity_at
ORDER BY ut.total_count DESC
```

**Performance:** Partition pruning on `occurred_at` limits scan to 1 monthly partition (~30 days). Composite index `(org_id, occurred_at)` on each partition.

---

## Module Structure

```
src/modules/activity-dashboard/
├── activity-dashboard.module.ts
├── controllers/activity-dashboard.controller.ts
├── services/activity-dashboard.service.ts
│              activity-dashboard.service.spec.ts
├── repositories/activity-event.repository.ts
│               activity-daily-summary.repository.ts
├── entities/
│   ├── organization.entity.ts
│   ├── app-user.entity.ts
│   ├── feature.entity.ts
│   ├── user-session.entity.ts
│   ├── activity-event.entity.ts
│   └── activity-daily-summary.entity.ts
└── dto/
    ├── inputs/top-users-query.dto.ts
    └── outputs/top-users.response.dto.ts
```

---

## Response Shape

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "userId": "uuid",
        "email": "user@example.com",
        "displayName": "John Doe",
        "totalCount": 342,
        "lastActivityAt": "2026-05-20T14:32:00Z",
        "actionBreakdown": [
          { "action": "view", "count": 200 },
          { "action": "create", "count": 80 },
          { "action": "export", "count": 62 }
        ],
        "topActions": [
          { "action": "view", "count": 200 },
          { "action": "create", "count": 80 },
          { "action": "export", "count": 62 }
        ]
      }
    ],
    "total_items": 10
  }
}
```

---

## Indexes

| Table | Index |
|---|---|
| `activity_events` (each partition) | `(org_id, occurred_at)`, `(user_id, occurred_at)`, `(feature_id, occurred_at)` |
| `user_sessions` | `(user_id, started_at)`, `(org_id, started_at)` |
| `activity_daily_summary` | `(org_id, summary_date)`, `(org_id, user_id, summary_date)` |
| `app_users` | `(org_id)`, `UNIQUE(email)` |
