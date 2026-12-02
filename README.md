<div align="center">

# AeroPulse

### Real-time aviation infrastructure monitoring & incident management simulation

<p>
  <a href="https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml"><img src="https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white" alt="Docker" /></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" /></a>
</p>

<p>
  A full-stack portfolio simulation for monitoring paired airport-support systems, investigating faults, managing incidents, and demonstrating resilient real-time delivery.
</p>

<p><a href="https://aeropulse.eastasia.cloudapp.azure.com/"><strong>Open the Azure-hosted demo</strong></a></p>

<p><strong>Simulation only.</strong> AeroPulse is not connected to operational airport systems, confidential data, or aviation decision-making.</p>

</div>

---

## Why AeroPulse?

Inspired by concepts observed during an Airports Authority of India CNS internship, AeroPulse models an operational workflow in software: simulated device telemetry is received, missed heartbeats and fault patterns are detected, active-standby failover is performed, durable alarms are raised, and incidents continue through repair, verification, reporting, and audit.

| Monitor | Respond | Learn |
| :--- | :--- | :--- |
| Telemetry, weather, heartbeat health, and redundancy readiness | Diagnostics, alarms, incidents, approvals, repair records, and controlled failback | Reliability metrics, maintenance history, recurring-failure recommendations, reports, and audit trail |

## Tech stack

<p align="left">
  <a href="https://react.dev/"><img src="https://skillicons.dev/icons?i=react" height="44" alt="React" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://skillicons.dev/icons?i=ts" height="44" alt="TypeScript" /></a>
  <a href="https://vite.dev/"><img src="https://skillicons.dev/icons?i=vite" height="44" alt="Vite" /></a>
  <a href="https://nodejs.org/"><img src="https://skillicons.dev/icons?i=nodejs" height="44" alt="Node.js" /></a>
  <a href="https://expressjs.com/"><img src="https://skillicons.dev/icons?i=express" height="44" alt="Express" /></a>
  <a href="https://www.postgresql.org/"><img src="https://skillicons.dev/icons?i=postgres" height="44" alt="PostgreSQL" /></a>
  <a href="https://www.prisma.io/"><img src="https://skillicons.dev/icons?i=prisma" height="44" alt="Prisma" /></a>
  <a href="https://redis.io/"><img src="https://skillicons.dev/icons?i=redis" height="44" alt="Redis" /></a>
  <a href="https://socket.io/"><img src="https://cdn.simpleicons.org/socketdotio/010101" height="44" alt="Socket.IO" /></a>
  <a href="https://www.docker.com/"><img src="https://skillicons.dev/icons?i=docker" height="44" alt="Docker" /></a>
  <a href="https://nginx.org/"><img src="https://skillicons.dev/icons?i=nginx" height="44" alt="Nginx" /></a>
  <a href="https://github.com/features/actions"><img src="https://skillicons.dev/icons?i=githubactions" height="44" alt="GitHub Actions" /></a>
</p>

## Architecture

```mermaid
flowchart LR
    U[Operations user] --> W[React operations console]
    W -->|REST + JWT| N[Nginx gateway]
    W <-->|Socket.IO / WebSocket| N
    N --> A[API instance A]
    N --> B[API instance B]
    A <--> P[(PostgreSQL)]
    B <--> P
    A <--> R[(Redis)]
    B <--> R
```

**React** renders operational views. **Express** owns validation, permissions, and domain rules. **PostgreSQL + Prisma** store durable history and constraints. **Socket.IO** delivers fresh events while REST remains the authoritative state. **Redis** shares events and elects one background-job leader. **Docker Compose** demonstrates two API instances behind Nginx.

## Interface preview

The operations console was reviewed at desktop and 393×852 mobile sizes across 15 primary pages. These screenshots show simulated data, not live aviation operations:

| Operations overview (desktop) | Operations overview (mobile) |
|---|---|
| ![AeroPulse overview desktop](docs/prompt-9-browser-review/overview-desktop.png) | ![AeroPulse overview mobile](docs/prompt-9-browser-review/overview-mobile.png) |

Browse the [desktop and mobile screenshot gallery](docs/prompt-9-browser-review/).

## Highlights

- **Resilient operations:** active-standby failover, heartbeat monitoring, durable failover history, and controlled manual failback.
- **Incident workflow:** diagnosis → alarm → assignment → repair → verification → resolution, with role-aware approvals.
- **Evidence-led insights:** reliability metrics, maintenance records, recurring-failure recommendations, UTC reporting, and audit history.
- **Secure by design:** bcrypt, JWT role enforcement, rate limits, validation, CSP/security headers, request IDs, and log redaction.
- **Quality gates:** automated API tests, React production build, migrations/seed validation, Compose validation, and Dependabot.

## Implementation details

The current implementation includes a TypeScript Express API, PostgreSQL/Prisma asset registry for ten logical systems and twenty simulated devices, five-second simulated telemetry, heartbeat monitoring, automatic active-standby failover, authorized manual failback, durable failover history, rule-based fault diagnostics, persistent alarms, incident and repair records, reliability analytics, recurring-failure recommendations, operational reports, audit activity, and cached real VIDP METAR observations. A React operations console provides overview, infrastructure, redundancy, fault diagnostics, alarm center, incident workflow, device maintenance history, reliability charts, recommendation reviews, reports, event history, simulation laboratory, device telemetry history, aviation weather and live telemetry views. Socket.IO broadcasts telemetry batches, status changes, alarms and incident changes; the browser refreshes current state through REST on events and reconnects. HTTP polling remains available during disconnection. JWT login protects the API and live stream. Administrators manage users and simulation scenarios; supervisors can assign engineers and approve urgent incident closure; assigned engineers can document investigations and repairs. A Docker Compose demonstration runs two API instances behind Nginx with PostgreSQL and Redis.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/v1/health` | API availability |
| POST | `/api/v1/auth/login` | Sign in and receive a short-lived JWT |
| GET | `/api/v1/auth/me` | Current account |
| GET, POST | `/api/v1/users` | List and create accounts (administrator) |
| PATCH | `/api/v1/users/:id` | Change account role, name or active state (administrator) |
| GET | `/api/v1/systems` | List systems with primary and secondary devices |
| GET | `/api/v1/systems/:code` | Retrieve one logical system |
| GET | `/api/v1/redundancy` | Active assignments, standby readiness, heartbeat policy and service state |
| GET | `/api/v1/failover-events` | Recent durable failover/failback attempts, up to 100 |
| POST | `/api/v1/systems/:code/failback` | Restore a recovered primary (administrator or supervisor) |
| POST | `/api/v1/simulation/devices/:code/heartbeat` | Pause or resume a simulated heartbeat (administrator) |
| GET | `/api/v1/diagnoses` | Suspected faults, evidence, history and configurable thresholds |
| PATCH | `/api/v1/diagnoses/:id/confirm` | Record a verified root cause |
| GET | `/api/v1/simulation/devices` | List current local simulation scenarios (administrator) |
| POST | `/api/v1/simulation/devices/:code/scenario` | Inject a device scenario (administrator) |
| POST | `/api/v1/simulation/systems/:code/scenario` | Inject a correlated system scenario (administrator) |
| GET | `/api/v1/alarms` | Active alarms or resolved history, with acknowledgement state |
| POST | `/api/v1/alarms/:id/acknowledge` | Acknowledge an alarm without resolving its fault |
| GET | `/api/v1/incidents` | Filtered incident queue |
| GET | `/api/v1/incidents/:id` | Incident detail, timeline and repairs |
| GET | `/api/v1/incidents/engineers` | Active engineers for assignment |
| POST | `/api/v1/incidents/:id/transition` | Advance one lifecycle step |
| POST | `/api/v1/incidents/:id/approve` | Supervisor approval for closure |
| POST | `/api/v1/incidents/:id/comments` | Add an investigation note |
| POST | `/api/v1/incidents/:id/repairs` | Record repair action, parts and cost |
| GET | `/api/v1/maintenance` | Paginated maintenance records with device, system, date, severity and root-cause filters |
| GET | `/api/v1/maintenance/:deviceCode` | Device incidents, repairs, downtime and replacement history |
| POST | `/api/v1/maintenance/:deviceCode/replacements` | Supervisor-authorized unit replacement record |
| GET | `/api/v1/analytics/reliability` | Recorded or clearly labelled demo reliability metrics for 7, 30 or 90 days |
| GET | `/api/v1/analytics/telemetry` | UTC hour/day aggregated device telemetry history |
| GET | `/api/v1/recommendations` | Current confirmed-cause recommendations and review status |
| POST | `/api/v1/recommendations/decisions` | Supervisor approval or decline tied to current evidence |
| GET | `/api/v1/reports` | Supervisor/admin recorded report preview or CSV export with UTC filters |
| GET | `/api/v1/report-documents/catalog` | Authorized catalog of ten professional report types and resource limits |
| GET | `/api/v1/report-documents/options` | Equipment, system, incident and work-order selections for a UTC reporting period |
| GET | `/api/v1/report-documents` | Supervisor/admin A4 PDF, JSON snapshot or CSV; validated UTC filters and audited generation |
| GET | `/api/v1/audit-events` | Supervisor/admin paginated authenticated-mutation audit activity |
| GET | `/api/v1/devices/:code/telemetry` | Paginated telemetry history and latest heartbeat |
| GET | `/api/v1/weather/vidp` | Real VIDP METAR observation with cache and freshness state |
| GET | `/api/v1/notes` | List simulated operations notes |
| GET | `/api/v1/notes/:id` | Retrieve one note |
| POST | `/api/v1/notes` | Create a note |

All endpoints except health and login require `Authorization: Bearer <token>`. The Socket.IO handshake also requires the token in `auth.token`. `POST /api/v1/notes` is administrator-only and accepts `systemName` and `message` as non-empty strings. Notes are temporary and are cleared when the API process stops. They are not equipment telemetry or operational records.

Telemetry history accepts `page` (default `1`) and `limit` (default `20`, maximum `100`). The simulator's default scenario is normal operation; its internal generator also supports gradual degradation, failure and recovery for administrator-controlled simulation. Local development runs one API process. Docker Compose uses a Redis leader lease so only one API runs background jobs, and can optionally delete telemetry/heartbeat rows older than `TELEMETRY_RETENTION_DAYS`.

The redundancy manager checks every five seconds. By default, a device becomes unavailable after three missed expected five-second heartbeats; set `HEARTBEAT_MISSED_LIMIT` (1–12) to change the threshold. On active-device failure it activates a healthy standby in a database transaction. If neither device is healthy, service availability becomes `OUTAGE`. A recovered primary remains inactive until an administrator or supervisor requests failback. Each attempt records its result and duration. The database locks each system row during assignment changes and enforces at most one active device per system with a partial unique index.

The diagnostic engine evaluates persisted simulated telemetry and heartbeat recency. Rules cover thermal stress, cooling fan symptoms, resource overload, memory pressure, storage pressure, network degradation, low voltage, missing heartbeat and correlated problems across both devices. Findings contain supporting measurements, suspected cause, severity, service impact and investigation steps. An engineer can separately record a confirmed root cause. Active findings are deduplicated per device and rule; resolved findings remain in history. Thresholds are configurable through the `DIAG_*` variables in `.env.example`. Injection names are never passed to the diagnostic rules.

Each active diagnosis creates one durable alarm. Severity levels are Information, Warning, Major and Critical. Unacknowledged Warning and Major alarms escalate after `ALARM_ESCALATE_AFTER_MS` (default two minutes); acknowledgements are stored per user and do not resolve faults. Recovery creates an informational history event. The browser requires an explicit Enable alarm sound click before playing a soft chime for ten seconds, repeating at one-minute intervals while the fault remains active. Volume and mute are local browser preferences. The Alarm Center retrieves active and historical alarms after reconnection.

Each new active Warning, Major or Critical alarm opens one incident. The lifecycle is Detected → Acknowledged → Assigned → Under Investigation → Under Repair → Verification → Resolved. Incident priority follows alarm escalation. Supervisors and administrators assign active maintenance engineers; the assigned engineer records notes and repairs. Urgent incidents need supervisor approval, and every incident requires the source fault to clear before resolution. Timeline events and repair records are durable. Device maintenance history lists incidents, confirmed causes, components, spare parts, recorded repair and replacement costs, repair duration, equipment downtime from missing-heartbeat diagnoses and service downtime from outage alarms. Supervisors can record physical unit replacement serials while keeping the logical device's history. These are recorded simulation intervals, not measured production uptime. Incident resolution is a verified human workflow, separate from automatic alarm recovery.

The Reliability page computes metrics from persisted simulation records. Overlapping diagnoses on one device form one fault episode. MTBF averages resolved-to-next-failure intervals; MTTR averages repair-start to verification intervals; MTTD averages first observed symptom to diagnosis; MTTA averages incident creation to acknowledgement. Missing samples display as unavailable instead of zero. Availability uses heartbeat-covered simulation time plus recorded missing-heartbeat or service-outage intervals; unobserved server-offline gaps are excluded. Failover rate uses automatic attempts, while expenditure sums recorded repairs and replacements. Trends and distributions use UTC dates. The separate Historical demo option calculates the same formulas from labelled illustrative event records and never mixes them into recorded results. Neither dataset represents operational airport performance.

The Recommendations page groups confirmed root causes per device within a configurable rolling window (30 days by default) and resets the count after a recorded unit replacement. Overlapping diagnostic rules form one failure episode. Default thresholds are 1: inspect/monitor, 2: preventive maintenance, 3: detailed investigation, 4: component review when the same component repeats, and 5: complete equipment replacement review. The page shows equipment age when known, component frequency, recorded repairs and cost, missing-heartbeat downtime, and an explicitly labelled linear 30-day repair-cost estimate when at least seven calendar days of age are available. No unrecorded replacement price is invented. Recommendations are decision support, not automatic replacement orders. A supervisor or administrator can approve or decline a recommendation with a note; the decision is stored against an evidence fingerprint and becomes stale when underlying evidence changes. Physical unit replacement remains a separate supervisor-authorized maintenance record that preserves old and new serial numbers. `RECOMMENDATION_*` values in `apps/api/.env.example` configure the policy.

Reports provide recorded incident, repair, replacement, failover and audit rows for a UTC date range of up to 365 days. Optional device and system filters are available where applicable. The browser preview and CSV export use the same query, return at most 5,000 rows, and CSV fields are quoted with formula-like values prefixed to prevent spreadsheet formula execution. Audit events record authenticated `POST`, `PATCH`, `PUT` and `DELETE` attempts after the response: actor, role snapshot, method, route, status and UTC time. They exclude request bodies, credentials and tokens. The audit write is best effort and intentionally separate from the original action transaction. Additional indexes support report time filters on diagnoses, incidents, repairs, replacements and audit events; telemetry retention and infrastructure scaling remain later work.

The reporting workspace also generates ten server-side A4 PDFs: infrastructure health, incidents, diagnostics, reliability, preventive maintenance, work-order completion, expenditure, replacement recommendations, failover/service availability, and an executive summary. Reports include identity, UTC period, actual recorded evidence, repeated table headers, page numbers and explicit empty states. Equipment/system filters and relevant incident/work-order selections are enforced on the backend. PDF preview and download share the same immutable file; CSV regenerates matching records at download time. The legacy CSV workspace remains available.

PDF generation uses PDFKit and bundled SIL Open Font License fonts for Latin and Devanagari text. Requests are restricted to supervisors/administrators, inclusive periods of at most 90 days, 1,000 report rows, 80 pages and 8 MiB. Each API process admits at most two active reports and one per user, with a per-user rate limit. Successful generation is audited before response delivery; this is not a client delivery receipt. Current registry health is labelled separately from historical observations, unknown metrics remain unavailable, and work-order expenditure is kept separate from potentially overlapping incident repair costs. PDF tests use PDF.js to parse real generated files. API development/testing requires Node.js 22.13 or later.

## Docker multi-instance demonstration

Docker Compose starts PostgreSQL, password-protected Redis, a one-time migration job, `api-a`, `api-b`, and Nginx-hosted web at `http://127.0.0.1:8080` (loopback only by default). The API instances share PostgreSQL. Redis provides the Socket.IO adapter, so an event emitted by the single background-job leader reaches clients connected to either API. A Redis lease (`aeropulse:leader`) permits only one instance to run the simulator, diagnostics, alarm sync, redundancy checks and weather refresh. The active leader renews its 10-second lease every 3 seconds; if it stops, the other instance can acquire the lease and start those jobs. Simulator control requests are broadcast through Redis so a request served by either API reaches the leader.

Set three distinct URL-safe local secrets (at least 32 characters) before starting; they are intentionally not committed:

```powershell
$env:AEROPULSE_JWT_SECRET = "use-a-unique-secret-with-at-least-32-bytes"
$env:AEROPULSE_DB_PASSWORD = "use-a-different-unique-url-safe-secret"
$env:AEROPULSE_REDIS_PASSWORD = "use-a-third-unique-url-safe-secret"
docker compose up --build -d
```

Check `docker compose ps`, then seed the illustrative inventory once with `docker compose --profile demo-seed run --rm seed`; schema migration does not seed production startup. Create an account with the local bootstrap workflow after the stack starts. To demonstrate HTTP continuity, keep the browser open, run `docker compose stop api-a`, and refresh an API-backed page. Nginx retries the remaining healthy API. Restart it with `docker compose start api-a`. For ordinary shutdown, run `docker compose down`; this keeps database and Redis volumes. Do not use volume-removal options as part of routine cleanup.

The Docker PostgreSQL database is separate from the existing local development database. Bootstrap its first administrator once before signing in:

```powershell
$env:AEROPULSE_BOOTSTRAP_ADMIN_EMAIL = "admin@example.com"
$env:AEROPULSE_BOOTSTRAP_ADMIN_PASSWORD = "choose-a-unique-long-password"
docker compose exec -e BOOTSTRAP_ADMIN_EMAIL -e BOOTSTRAP_ADMIN_PASSWORD api-a npm run auth:bootstrap
```

This is a local resilience demonstration, not complete infrastructure HA. The Nginx container, Redis, PostgreSQL database and one Docker host remain single points of failure. A Redis outage stops cluster startup rather than allowing two simulator leaders.

The weather response is labelled `simulated: false` and includes observation and fetch timestamps, temperature (°C), dew point (°C), visibility (statute miles), wind speed (knots), wind direction (degrees), pressure (hPa), conditions and raw METAR when available. A cached observation may be returned with `stale: true` after an upstream error; without an observation the endpoint returns `503`. The Aviation Weather Center is an external source and may be unavailable.

## Local development

Requires Node.js 22.13 or later, npm and PostgreSQL 16 or later. Copy `apps/api/.env.example` to ignored `apps/api/.env` and set a local `DATABASE_URL` and a unique random `JWT_SECRET` of at least 32 bytes. Set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` there temporarily; the password must be 12–72 UTF-8 bytes. From the repository root:

```powershell
cd apps/api
npm.cmd ci
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run auth:bootstrap
npm.cmd test
npm.cmd run dev
```

Remove `BOOTSTRAP_ADMIN_PASSWORD` from `.env` after creating the first administrator. Bootstrap refuses to run if an administrator already exists. Subsequent accounts are created in the User management page. Never commit `.env` or share account passwords in issues or screenshots.

In a second terminal, start the frontend:

```powershell
cd apps/web
npm.cmd ci
npm.cmd run dev
```

Open `http://127.0.0.1:5173/` and sign in. Vite proxies `/api` and `/socket.io` to the backend on port 4000. The Redundancy page shows heartbeat recency, active assignment, standby readiness and event history. Administrators can pause an active device's simulated heartbeat to demonstrate failover, then resume it; supervisors and administrators can request failback after primary recovery. Fault Diagnostics shows suspected causes and lets users record investigation results. Administrators can inject device or system scenarios in Simulation Laboratory. In the Docker stack, those commands are broadcast through Redis to the job leader. The desktop-first console supports light/dark themes, search and filters, and a collapsible sidebar. Live telemetry and status events invalidate the relevant REST queries; when the stream is unavailable the frontend polls every five seconds. Socket.IO events are transient, so reconnect re-fetches the durable current state from the API. The browser keeps the JWT in session storage, which clears when its tab session ends.

### Isolated local API test database

Do not run integration tests against a development database. From `apps/api`, start the dedicated test PostgreSQL container, then run the helper. It verifies the connection, applies migrations, seeds the test database and executes the full API suite with an explicit test-only `DATABASE_URL`.

```powershell
cd D:\AAI\apps\api
docker compose -f ../../docker-compose.test.yml up -d --wait
npm.cmd run test:local
```

The test setup uses the separate `aeropulse_test` database and `aeropulse-test-data` volume on `127.0.0.1:55432`. When finished, run `docker compose -f ../../docker-compose.test.yml down`; this stops the test containers and preserves the volume.

With both servers running, set `REALTIME_TOKEN` to a valid token from `POST /api/v1/auth/login`, then run `npm.cmd run check:realtime` from `apps/web` to verify a telemetry batch through the Vite websocket proxy.

On systems where the `npm` PowerShell shim works, `npm` can replace `npm.cmd`. The API listens on port 4000 by default; set `PORT` to use another port.

## Security and CI

The API limits login attempts and authenticated mutation requests, hashes passwords with bcrypt, validates JWT issuer/audience/algorithm, uses strict request validation and 16 KB JSON bodies, disables Express branding, and sends browser hardening headers including CSP, `nosniff`, frame denial and referrer policy. Every response includes `X-Request-Id`. Set `LOG_FORMAT=json` for structured request logs; logs exclude passwords, tokens and request bodies. In Docker production mode, telemetry retention is enabled for 90 days. Set `TELEMETRY_RETENTION_DAYS` only after deciding the retention period for your environment.

GitHub Actions in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) starts PostgreSQL, runs migrations and seed data, executes API tests serially, checks frontend lint, unit and audio tests, builds the web app, runs desktop/mobile Chromium browser tests, and validates Compose syntax. Failed browser traces are retained briefly as CI artifacts. Dependabot checks npm and GitHub Actions dependencies monthly. CI validates the repository; it does not deploy the Azure demo. For self-hosted deployments, use the platform’s secret store, terminate TLS at a reverse proxy or load balancer, and keep database/Redis access private.

The browser suite covers sign-in gating, responsive page views and notification inbox interactions with intercepted API responses; it is not a live-service integration test. The live two-backend notification recovery and local-only adapters were separately verified under Prompt 6. For local checks from `apps/web`, run `npm.cmd run lint`, `npm.cmd run test:unit`, `npm.cmd run test:audio`, and `npm.cmd run test:e2e` after installing Chromium with `npx.cmd playwright install chromium`. The reproducible, bounded runtime benchmark entry point is `apps/api/scripts/benchmark-runtime.mjs`; measured results and limitations are recorded in `docs/performance-benchmark-2026-11-27.md`.

The current measured benchmark and caveats are documented in [`docs/performance-benchmark-2026-11-27.md`](docs/performance-benchmark-2026-11-27.md); the result files and historical notes remain explicitly local/simulation evidence. Deployment, migration, recovery and operator demo procedures are in [`docs/operations-guide.md`](docs/operations-guide.md). The endpoint catalog is [`docs/api-reference.md`](docs/api-reference.md), and the complete bilingual interview pack is in [`docs/interview-preparation/`](docs/interview-preparation/).

Root Compose now requires three separate URL-safe secrets: `AEROPULSE_DB_PASSWORD`, `AEROPULSE_REDIS_PASSWORD` and `AEROPULSE_JWT_SECRET`. Database migrations run separately from demo seeding; seed only through the explicit `demo-seed` profile when preparing a local demo. The web port binds to loopback by default. Compose is not a public production deployment; an authorized operator must provide TLS ingress, managed secrets, backup/restore, monitoring and infrastructure availability controls.

Example request:

```powershell
$session = Invoke-RestMethod -Uri http://localhost:4000/api/v1/auth/login -Method Post -ContentType application/json -Body (@{email='admin@example.com';password='your-local-password'} | ConvertTo-Json)
$headers = @{ Authorization = "Bearer $($session.token)" }
Invoke-RestMethod -Uri 'http://localhost:4000/api/v1/devices/RADAR-P/telemetry?limit=5' -Headers $headers
Invoke-RestMethod -Uri 'http://localhost:4000/api/v1/weather/vidp' -Headers $headers
```

## Repository structure

```text
AeroPulse/
├── apps/
│   ├── api/                 # Express API, Prisma schema, simulator, domain services
│   └── web/                 # React operations console
├── infrastructure/nginx/    # Docker gateway configuration
├── .github/workflows/       # CI pipeline
└── docker-compose.yml       # Local multi-instance demonstration
```

## Author

Built by [Dishant Saini](https://github.com/DishantSaini55) as an independent portfolio project inspired by aviation infrastructure concepts.

Equipment readings are labelled simulated. Public aviation weather observations are labelled as external data. AeroPulse is not suitable for operational monitoring or aviation decisions. Operational timestamps in the console are displayed in UTC, independent of the browser's local timezone.
