# AeroPulse

### Real-time operations console for simulated aviation infrastructure

[![CI](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml)
![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

[Live demo](https://aeropulse.eastasia.cloudapp.azure.com/) | [Screenshots](docs/prompt-9-browser-review/) | [CI workflow](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml)

> **Simulation only.** AeroPulse is a portfolio project, not an airport operations system. Equipment telemetry and events are simulated and must not be used for operational or aviation decisions. Weather is a separate public observation.

## Contents

- [Overview](#overview)
- [Application capabilities](#application-capabilities)
- [Operational behavior](#operational-behavior)
- [Roles and permissions](#roles-and-permissions)
- [Architecture](#architecture)
- [API overview](#api-overview)
- [Run with Docker Compose](#run-with-docker-compose)
- [Local development](#local-development)
- [Testing and runtime verification](#testing-and-runtime-verification)
- [Security and operating limits](#security-and-operating-limits)
- [Repository layout](#repository-layout)
- [Documentation](#documentation)

## Overview

AeroPulse demonstrates an end-to-end infrastructure operations workflow: monitor paired devices, detect simulated faults, coordinate incident response and maintenance, then review the recorded evidence. The browser console is backed by an authenticated API, PostgreSQL records, Redis-assisted real-time delivery, and a two-instance Docker Compose demonstration.

The optional demo seed creates ten logical systems and twenty simulated devices. The simulator produces equipment telemetry and heartbeat events. The weather workspace reads public METAR observations for VIDP separately from that simulated data.

| Desktop | Mobile |
| --- | --- |
| ![AeroPulse overview on desktop](docs/prompt-9-browser-review/overview-desktop.png) | ![AeroPulse overview on mobile](docs/prompt-9-browser-review/overview-mobile.png) |

## Application capabilities

### Observe infrastructure

- **Overview:** summarizes logical services, device count, active assignments, recent heartbeats, active alarms, recent telemetry, and weather. The connection indicator distinguishes a live Socket.IO stream from REST polling.
- **Infrastructure inventory:** search by device or system and filter by system and primary/standby role. Each row shows assignment, heartbeat freshness, latest temperature, and last sample time.
- **Device details:** inspect registry health, current role and assignment, last heartbeat, and historical telemetry. Available measurements include temperature, CPU, memory, latency, packet loss, voltage, battery, signal, fan speed, disk use, and current.
- **Redundancy:** review system availability, active device, healthy standby readiness, effective heartbeat policy, and failover/failback history. Authorized supervisors or administrators can request a controlled failback after primary recovery.
- **Aviation weather:** review the latest available VIDP METAR, parsed conditions, and observation freshness. Cached data is marked stale when the upstream source is unavailable.

### Diagnose and respond

- **Fault diagnostics:** evaluate persisted telemetry and heartbeat recency against rules for thermal stress, fan symptoms, CPU/memory/disk pressure, network latency or packet loss, low voltage, missing heartbeats, and correlated device faults. Each finding includes evidence, a suspected cause, severity, impact, and investigation steps.
- **Alarm center:** inspect active alarms and resolved history. Acknowledgement is stored per user and does not clear a fault. Warning and Major alarms can escalate when left unacknowledged; recovery generates a separate informational history event.
- **Alarm audio and voice announcements:** browser sound and speech require a user gesture. Maintenance notices share a prioritized speech queue; critical alarms can preempt routine announcements. Mute and voice preferences are local to the browser and do not acknowledge or resolve an alarm.
- **Incident workflow:** follow an alarm-linked case through `Detected`, `Acknowledged`, `Assigned`, `Under Investigation`, `Under Repair`, `Verification`, and `Resolved`. The record keeps its timeline, engineer assignment, comments, repair actions, parts, and costs.
- **Persistent notifications:** use a durable per-user inbox with unread counts, read state, delivery status, retry attempts, deduplication, and preference controls. Browser clients receive invalidation events and then refresh the authoritative inbox from the API.
- **Email and Web Push adapters:** local test adapters can post to a loopback collector only. No SMTP service or browser push provider is configured by default.

### Plan and review maintenance

- **Maintenance overview:** review upcoming and overdue work, active and completed orders, preventive compliance, recorded expenditure, engineer workload, and downtime coverage for a selected UTC range.
- **Preventive plans:** create and edit recurring maintenance schedules with equipment, engineer, frequency, lead time, duration, priority, and checklist template.
- **Work orders:** create and manage preventive, corrective, inspection, and replacement work. Record checklist results, findings, parts, labor, and other costs. Work order status and transitions remain durable.
- **Maintenance calendar and history:** browse scheduled work, device-specific incidents and repairs, recorded replacement serials, costs, and downtime.
- **Redundancy safeguards:** maintenance readiness checks evaluate active/standby health and heartbeat freshness. Verification and supervisor review gate actions that affect standby eligibility; a saved work order alone does not switch equipment state.
- **Replacement recommendations:** group confirmed root causes into evidence-linked episodes. Recommendations can suggest monitoring, preventive maintenance, investigation, component review, or equipment replacement review. A supervisor can approve or decline with a note. Approval does not record a physical replacement; that remains a separate maintenance action.

### Analyze, report, and administer

- **Reliability analytics:** calculate failure episodes, equipment and service availability, observed downtime, MTBF, MTTR, MTTD, MTTA, recurring faults, automatic failover results, and recorded maintenance costs.
- **Recorded vs. demo analytics:** recorded metrics use persisted simulation data. The Historical demo dataset is labelled illustrative, uses the same metric definitions, and is never combined with recorded results. Missing observations are shown as unavailable rather than treated as zero.
- **Reports:** generate PDF or CSV outputs for infrastructure health, incidents, diagnostics, reliability, preventive maintenance, work-order completion, expenditure, replacement recommendations, failover/service availability, and executive summary.
- **Event history:** supervisors and administrators can review audited authenticated API mutations by actor, role, route, result, and UTC timestamp. Request bodies, credentials, and tokens are not included.
- **User management:** administrators create users and update their names, roles, and active status.
- **Simulation lab:** administrators can apply supported scenarios to a device or system and pause/resume simulated heartbeats to demonstrate diagnostic and failover behavior.

## Operational behavior

### Telemetry, heartbeat, and failover

The simulator persists measurements and publishes telemetry batches. The expected heartbeat interval is five seconds. By default, a device is considered unavailable after three missed intervals (15 seconds); `HEARTBEAT_MISSED_LIMIT` changes the missed-interval threshold from 1 to 12. The API returns the effective policy and the UI uses that backend policy for heartbeat freshness labels.

The redundancy monitor evaluates each logical system. If its active device becomes unavailable and its paired standby is healthy and eligible, the monitor activates the standby in a database transaction. When neither device can safely provide service, the system is marked `OUTAGE`. Assignment changes lock the system row and the database enforces at most one active device per system. Failover attempts record their result and duration. A recovered primary stays inactive until an administrator or supervisor requests failback.

In Docker Compose, Redis coordinates a single background-job leader across the two API instances. That leader runs the simulator, diagnosis/alarm synchronization, redundancy checks, and scheduled maintenance work. Redis also shares Socket.IO events across API instances. If the browser stream disconnects, REST polling continues; on reconnect, the browser reloads durable state instead of relying on missed transient events.

### Diagnosis, alarms, and incidents

Diagnostics evaluate persisted measurements and heartbeat age using configurable `DIAG_*` thresholds in [`apps/api/.env.example`](apps/api/.env.example). Active findings are deduplicated per device and rule. Resolved findings remain available for history and reliability analysis.

An active diagnosis produces a durable alarm. Severity levels are Information, Warning, Major, and Critical. Unacknowledged Warning and Major alarms can escalate after `ALARM_ESCALATE_AFTER_MS` (two minutes by default; allowed configuration is 15 seconds to one hour). Acknowledgement is per user and does not resolve the diagnosis. When symptoms clear, the alarm is resolved and an informational recovery record is created.

New active Warning, Major, or Critical alarms can create incidents. Incident priority follows alarm severity. Administrators and supervisors assign active maintenance engineers; an assigned engineer may advance the case and record investigation or repair details. The source fault must clear before resolution, and urgent closure requires supervisor or administrator approval. Automatic alarm recovery and human incident closure are separate steps.

### Notifications

Notification events and per-user recipient rows are stored durably. A unique event source key prevents duplicate events during concurrent processing; delivery attempts track status, retry count, and next attempt. Inbox reads and preferences are scoped to the authenticated user. Socket.IO announces changes, while the API remains the source for inbox contents and preference state.

The optional `LocalEmailAdapter` and `LocalWebPushAdapter` accept only HTTP(S) loopback collector URLs (`localhost`, `127.0.0.1`, or `::1`). They are for local verification and do not contact mail servers or browser push services. Configure provider-specific transports separately before sending real external messages.

### Reliability calculations and recommendations

The Reliability workspace calculates metrics from recorded simulation events:

- **MTBF:** mean time between resolved-to-next-failure intervals.
- **MTTR:** mean repair-start to verification interval.
- **MTTD:** mean first observed symptom to diagnosis interval.
- **MTTA:** mean incident creation to acknowledgement interval.
- **Availability and downtime:** use observed heartbeat coverage and recorded missing-heartbeat or service-outage intervals. Unobserved server-offline gaps are excluded.
- **Fault episodes:** overlapping diagnoses on one device are grouped as one physical episode for analysis. Failover metrics count automatic attempts; expenditure sums recorded repairs and replacements.

Trends use UTC. If a metric has too few observations, the UI reports it as unavailable. Historical demonstration analytics use a separate labelled dataset and do not modify or supplement recorded metrics.

Recommendations consider confirmed root causes for each device over a configurable window (`RECOMMENDATION_WINDOW_DAYS`, 30 days by default). Overlapping diagnosis rules are grouped, and the count restarts after a recorded unit replacement. At default thresholds, two episodes suggest preventive maintenance, three suggest investigation, four can suggest component review when at least three episodes involve the same component, and five suggest an equipment review. Two same-cause failures after verified corrective maintenance also require investigation. Thresholds are configurable with `RECOMMENDATION_*` variables. Decisions are linked to an evidence fingerprint and become stale when that evidence changes. The optional 30-day repair-cost projection is shown only after at least seven observed days since commissioning or replacement; unknown replacement prices are not invented.

### Reporting and audit

The reporting workspace provides ten server-generated A4 PDF types and CSV exports. PDF generation uses recorded evidence, validated UTC periods, repeated table headers, page numbers, and explicit empty-data states. The selected PDF preview and download use the same generated file; CSV is regenerated from the selected filters at download time.

Document generation is supervisor/administrator-only. PDF document requests cover up to 90 days, at most 1,000 records and 80 pages, and 8 MiB; concurrency is capped at two active reports per API process and one per user, with a per-user rate limit of 12 generations per minute. The separate activity-report API supports incident, repair, replacement, failover, and audit data with UTC filters, up to 365 days and 5,000 rows. CSV output protects against spreadsheet formula execution. Audit records capture authenticated mutation metadata after the response and deliberately omit request bodies, passwords, and tokens.

## Roles and permissions

| Role | Typical access |
| --- | --- |
| **Administrator** | Manage users; control simulator scenarios and heartbeats; perform supervisor-authorized approvals, assignments, and failback. |
| **Supervisor** | Assign active maintenance engineers; approve urgent incident closure, recommendation decisions, replacement records, and controlled failback. |
| **Maintenance engineer** | Investigate and document assigned incidents/work orders, record repairs and checklist results, and confirm diagnosis findings where permitted. |

The API checks identity, active-account status, role, assignment, and workflow state for protected actions. Hiding a control in the browser is not treated as authorization.

## Architecture

```mermaid
flowchart LR
    B[Browser: React and TypeScript] -->|REST and JWT| N[Nginx gateway]
    B <-->|Socket.IO| N
    N --> A[API instance A: Express]
    N --> C[API instance B: Express]
    A <--> P[(PostgreSQL and Prisma)]
    C <--> P
    A <--> R[(Redis)]
    C <--> R
```

| Component | Responsibility |
| --- | --- |
| React, TypeScript, Vite | Responsive operations console, route-level views, local presentation preferences, and browser tests. |
| Express API | Authentication, request validation, role checks, operational rules, and REST endpoints. |
| PostgreSQL and Prisma | Durable users, equipment registry, telemetry, diagnoses, alarms, incidents, maintenance, notifications, reports, and audit data. |
| Redis | Cross-instance Socket.IO adapter and single-leader coordination for background work. |
| Nginx | Serves the web app and proxies API/WebSocket traffic across the two API instances. |
| Docker Compose | Reproducible local multi-instance stack with health checks, migration job, optional seed job, and persistent data volumes. |
| GitHub Actions | Backend regression, dependency audits, frontend checks, Playwright, production builds, and Compose configuration validation. |

**Technology:** React 19, TypeScript, Vite, Express, Prisma, PostgreSQL 16, Redis 7, Socket.IO, Nginx, Docker Compose, and GitHub Actions.

## API overview

The API is versioned under `/api/v1`. Business endpoints use a bearer JWT returned by `POST /api/v1/auth/login`; `/api/v1/auth/me` returns the current account. Health/readiness endpoints support service checks. The Socket.IO handshake uses the same authenticated identity.

| API area | Principal routes | Purpose |
| --- | --- | --- |
| Health and authentication | `/health`, `/ready`, `/auth/login`, `/auth/me` | Service availability, readiness, sign-in, and current account. |
| Users | `/users`, `/users/:id` | Administrator-managed account listing, creation, and updates. |
| Systems and failover | `/systems`, `/systems/:code`, `/redundancy`, `/failover-events`, `/systems/:code/failback` | System inventory, current assignments, standby status, history, and authorized failback. |
| Devices and telemetry | `/devices/:code/telemetry`, `/monitoring/snapshot` | Device history, latest readings, and the heartbeat policy used by the UI. |
| Simulation controls | `/simulation/devices`, `/simulation/devices/:code/scenario`, `/simulation/systems/:code/scenario`, `/simulation/devices/:code/heartbeat` | Administrator-only scenarios and heartbeat controls. |
| Diagnostics and alarms | `/diagnoses`, `/diagnoses/:id/confirm`, `/alarms`, `/alarms/:id/acknowledge` | Findings, confirmation, active/history alarms, and per-user acknowledgements. |
| Incidents | `/incidents`, `/incidents/:id`, `/incidents/engineers`, `/incidents/:id/transition`, `/incidents/:id/approve`, `/incidents/:id/comments`, `/incidents/:id/repairs` | Incident queue, detail, assignment, workflow transitions, approval, notes, and repairs. |
| Maintenance | `/maintenance/*` | Plans, work orders, calendar, readiness, options, costs, device history, and replacement records. |
| Notifications | `/notifications`, `/notifications/:id/read`, `/notifications/read-all`, `/notification-preferences` | User-scoped inbox, read state, and preferences. |
| Analytics | `/analytics/reliability`, `/analytics/telemetry` | Recorded or labelled demo reliability metrics and aggregated telemetry. |
| Recommendations | `/recommendations`, `/recommendations/decisions` | Evidence-based maintenance recommendations and review decisions. |
| Reports and audit | `/reports`, `/report-documents/*`, `/audit-events` | Filtered activity reports, PDF documents, report options, and audit history. |
| Weather | `/weather/vidp` | Cached VIDP METAR observation and freshness metadata. |
| Operations notes | `/notes`, `/notes/:id` | Small API-only notes sample; it is process-local and is not telemetry or a durable operational record. |

The Socket.IO channel broadcasts telemetry batches, status changes, alarms, incidents, maintenance changes, and notification invalidations. Clients re-fetch current state over REST after an invalidation or reconnection.

Example authenticated read from the PowerShell API on port 4000:

```powershell
$login = Invoke-RestMethod -Uri "http://127.0.0.1:4000/api/v1/auth/login" `
  -Method Post -ContentType "application/json" `
  -Body (@{ email = "admin@example.com"; password = "your-local-password" } | ConvertTo-Json)
$headers = @{ Authorization = "Bearer $($login.token)" }
Invoke-RestMethod -Uri "http://127.0.0.1:4000/api/v1/monitoring/snapshot" -Headers $headers
```

## Run with Docker Compose

Requirements: Docker Desktop or Docker Engine with the Compose plugin. The local web console binds to `127.0.0.1:8080`.

In PowerShell, set three distinct random secrets before starting. Database and Redis passwords must be URL-safe and at least 32 characters; `AEROPULSE_JWT_SECRET` must contain at least 32 bytes. Keep secrets out of Git.

```powershell
$env:AEROPULSE_JWT_SECRET = "replace-with-a-unique-random-secret-at-least-32-characters"
$env:AEROPULSE_DB_PASSWORD = "replace-with-a-different-url-safe-secret-at-least-32-characters"
$env:AEROPULSE_REDIS_PASSWORD = "replace-with-another-url-safe-secret-at-least-32-characters"
docker compose up --build -d
```

Compose applies migrations, then starts PostgreSQL, Redis, two API instances, and the Nginx-hosted web app. To add the optional demonstration inventory to a fresh database, run:

```powershell
docker compose --profile demo-seed run --rm seed
```

Create the first administrator from your shell environment:

```powershell
$env:BOOTSTRAP_ADMIN_EMAIL = "admin@example.com"
$env:BOOTSTRAP_ADMIN_PASSWORD = "choose-a-unique-long-password"
docker compose exec -e BOOTSTRAP_ADMIN_EMAIL -e BOOTSTRAP_ADMIN_PASSWORD api-a npm run auth:bootstrap
```

Open [http://localhost:8080](http://localhost:8080) and sign in with that account. Use `docker compose ps` for service health and `docker compose logs -f api-a api-b web` to follow application logs. `docker compose down` stops services and preserves volumes.

This Compose setup demonstrates app-level API redundancy on one Docker host. Nginx, Redis, PostgreSQL, and that host remain infrastructure dependencies; it is not a multi-region or fully highly available production platform.

To demonstrate HTTP continuity, keep the browser open, stop one API instance, refresh an API-backed page, then start it again:

```powershell
docker compose stop api-a
docker compose start api-a
```

Nginx can route requests to the remaining healthy API instance. This exercise demonstrates API process failover; it does not test failure of the Nginx host or PostgreSQL/Redis services.

## Local development

Requirements: Node.js 22.13 or later, npm, and a local PostgreSQL 16 database. For a single API process, Redis is optional. Start PostgreSQL separately, then from the repository root copy the example configuration:

```powershell
Copy-Item apps/api/.env.example apps/api/.env
```

Set `DATABASE_URL` to your local database and set a unique `JWT_SECRET` of at least 32 bytes in the ignored `apps/api/.env`. Set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` only while creating the first administrator; passwords must be 12-72 UTF-8 bytes. From `apps/api`:

```powershell
npm.cmd ci
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run auth:bootstrap
npm.cmd run dev
```

After bootstrap succeeds, remove the bootstrap password from `.env`. The bootstrap script refuses to create an administrator when one already exists. Later users are managed in the application.

In a second terminal, start the frontend:

```powershell
cd apps/web
npm.cmd ci
npm.cmd run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Vite proxies `/api` and `/socket.io` to `http://127.0.0.1:4000` by default. Set `AEROPULSE_API_PROXY_TARGET` in `apps/web/.env` to use another development API origin. Production traffic continues to use Nginx routing.

The local simulator defaults to the Normal scenario. Administrators can use the Simulation lab to demonstrate degradation, failure, recovery, missing heartbeat, and other supported conditions. With a local single API process, controls apply to that process; the Docker deployment broadcasts simulator controls through Redis to the active job leader.

### Configuration reference

Copy [`apps/api/.env.example`](apps/api/.env.example) and [`apps/web/.env.example`](apps/web/.env.example) for the documented local settings. Common API values:

| Variable | Purpose | Default or constraint |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. | Required. |
| `JWT_SECRET` | Signs and verifies API and Socket.IO tokens. | Required; minimum 32 bytes. |
| `PORT` | Local API listener. | `4000`. |
| `REDIS_URL` | Enables cross-instance pub/sub and leader coordination. | Optional for a single local API; Compose supplies Redis. |
| `HEARTBEAT_MISSED_LIMIT` | Number of expected heartbeat intervals before unavailable status. | `3`; integer from 1 to 12. |
| `DIAG_*` | Telemetry thresholds used by fault diagnosis rules. | See `.env.example` for each metric and default. |
| `ALARM_ESCALATE_AFTER_MS` | Delay before eligible unacknowledged alarms escalate. | `120000`; from 15000 to 3600000 ms. |
| `RECOMMENDATION_*` | Root-cause window and recommendation thresholds. | See `.env.example`; defaults include a 30-day window. |
| `TELEMETRY_RETENTION_DAYS` | Optional retention period for simulated telemetry and heartbeat records. | Disabled locally unless configured; Compose sets 90 days. Allowed range 1 to 3650 days. |
| `AEROPULSE_API_PROXY_TARGET` | Vite development proxy target for `/api` and `/socket.io`. | `http://127.0.0.1:4000`. |

## Testing and runtime verification

### Standard frontend checks

From `apps/web`, install dependencies and run the same main frontend checks used by CI:

```powershell
npm.cmd ci
npm.cmd run lint
npm.cmd run test:unit
npm.cmd run test:audio
npm.cmd run test:e2e
npm.cmd run build
```

The Playwright suite checks sign-in gating, responsive operations views, and notification inbox interactions. The audio suite covers opt-in speech/audio behavior, priority, muting, and cleanup. The production build runs TypeScript project checks before Vite bundling.

Install the Playwright browser once on a local workstation before the first browser run:

```powershell
npx.cmd playwright install chromium
```

### Backend checks

From `apps/api`, `npm.cmd test` builds the API and runs Node's test suite. CI runs `npm run test:ci` with serial test execution against its PostgreSQL 16 service.

For the full database-backed suite locally, use the dedicated test database container rather than a development or production database. From `apps/api`:

```powershell
docker compose -f ../../docker-compose.test.yml up -d --wait
npm.cmd run test:local
```

By default, the helper targets the isolated loopback `aeropulse_test` database on port `55432`, deploys migrations and seeds fixtures, then runs the backend suite. `TEST_DATABASE_URL` can override that target; never point it at development or production data. Stop the test containers when finished:

```powershell
docker compose -f ../../docker-compose.test.yml down
```

The test volume is retained by `down`; avoid `down -v` unless test data removal is intentional.

### Runtime checks and performance tools

The repository includes reusable scripts under `apps/api/scripts/` for the authenticated notification browser workflow, two-backend Redis interruption/recovery, and maintenance runtime checks. These use an isolated test database; build the API and web assets first where required. The Redis recovery harness starts and stops its dedicated Compose Redis service as part of the experiment.

For the notification runtime checks, build the web app, install Chromium, and start/seed the isolated test database before running the API scripts:

```powershell
cd apps/web
npm.cmd ci
npm.cmd run build
npx.cmd playwright install chromium

cd ../api
npm.cmd run build
docker compose -f ../../docker-compose.test.yml up -d --wait
npm.cmd run test:local
npm.cmd run verify:notifications:browser
npm.cmd run verify:notifications:redis
```

The browser harness verifies an authenticated inbox, read state, saved preferences, and live Socket.IO invalidation. The Redis harness runs two API instances, interrupts and restores Redis, and checks that exactly one notification dispatcher leader resumes and pending delivery reaches both backends. Both use temporary test records and clean them up.

`apps/api/scripts/benchmark-local.mjs` is a bounded, read-only probe for a loopback API. It requires `BENCH_URL` and `BENCH_TOKEN`, allows only the monitoring snapshot, alarm list, and notification inbox GET routes, and reports throughput, status counts, and p50/p95/p99 latency. It accepts at most 1,000 requests and 20 concurrent workers. The runtime benchmark runner is constrained to the isolated loopback test database and writes a JSON results file; review the output before recording a new measurement. See the [performance report](docs/performance-benchmark-2026-11-27.md) for recorded measurements.

## Security and operating limits

- Passwords must be 12-72 UTF-8 bytes and are bcrypt-hashed. JWTs use HS256 with issuer/audience validation, a one-hour lifetime, and active-account checks. Browser tokens live in session storage.
- Protected actions are role-checked on the API. Inputs are schema-validated; JSON request bodies are limited to 16 KiB. Login is limited to 10 attempts per 15 minutes; authenticated mutations are limited to 300 requests per 15 minutes.
- Browser responses include security headers and a Content Security Policy. Every response includes a request ID. Optional JSON request logs include actor and timing metadata, not passwords, tokens, or request bodies.
- `TRUST_PROXY_HOPS` defaults to `0`; set it to the exact trusted proxy hop count only when the API sits behind a known reverse proxy.
- Compose binds the web port to loopback by default. Keep PostgreSQL and Redis private, store deployment secrets in the platform secret manager, and terminate public HTTPS at a trusted reverse proxy or load balancer.
- Optional telemetry retention removes old simulated telemetry/heartbeat records only when configured. Decide retention values for the environment before enabling it.
- The simulator, local notification collectors, and historical demo analytics are verification/demo facilities. The local notification adapters do not send real email or Web Push messages.
- GitHub Actions validates and builds the repository; it does not deploy the Azure demo.

## Repository layout

```text
AeroPulse/
|-- apps/
|   |-- api/                 Express API, Prisma schema, simulator, domain services, tests
|   `-- web/                 React console, unit/audio tests, Playwright, Vite build
|-- infrastructure/nginx/   Reverse proxy and API failover routing
|-- packages/shared/         Shared package code
|-- docs/                    Engineering reports, measurements, screenshots
|-- .github/workflows/       CI configuration
`-- docker-compose.yml       Local multi-instance demonstration
```

## Documentation

- [Engineering report](docs/final-engineering-report.md)
- [Performance measurements](docs/performance-benchmark-2026-11-27.md)
- [Desktop and mobile screenshot gallery](docs/prompt-9-browser-review/)

Built by [Dishant Saini](https://github.com/DishantSaini55).
