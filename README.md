# AeroPulse

### Real-time operations console for simulated aviation infrastructure

[![CI](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml)
![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

[Live demo](https://aeropulse.eastasia.cloudapp.azure.com/) | [Screenshots](docs/prompt-9-browser-review/) | [CI workflow](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml)

> **Simulation only.** AeroPulse is a portfolio project, not an airport operations system. Equipment telemetry and events are simulated and must not be used for operational or aviation decisions. The weather view is a separate public observation.

## Overview

AeroPulse demonstrates an end-to-end infrastructure operations workflow: monitor paired devices, detect simulated faults, coordinate incident response and maintenance, and review the evidence afterward. The browser console is backed by an authenticated API, PostgreSQL records, Redis-assisted real-time delivery, and a two-instance Docker Compose deployment.

| Desktop | Mobile |
| --- | --- |
| ![AeroPulse overview on desktop](docs/prompt-9-browser-review/overview-desktop.png) | ![AeroPulse overview on mobile](docs/prompt-9-browser-review/overview-mobile.png) |

## Features

### Monitor systems and service health

- **Operations overview:** current logical services, devices, active assignments, recent heartbeats, alarms, telemetry, weather, and live connection state.
- **Infrastructure inventory:** search and filter devices by logical system and primary or standby role.
- **Device details:** health, redundancy assignment, heartbeat freshness, and historical telemetry charts.
- **Redundancy monitor:** active and standby readiness, service availability, the effective heartbeat policy, and durable failover history. A healthy standby can be activated automatically; a recovered primary requires an authorized manual failback.
- **Aviation weather:** current or cached VIDP METAR data from the Aviation Weather Center, with source and freshness labels.

### Detect faults and coordinate response

- **Fault diagnostics:** rule-based findings with supporting measurements, suspected cause, severity, service impact, and investigation steps. Authorized users can record a confirmed root cause.
- **Alarm center:** active and resolved alarms with per-user acknowledgements. Acknowledging an alarm does not resolve its underlying fault. Optional browser audio requires a user gesture and can be muted locally.
- **Incident management:** a recorded workflow from detection and assignment through investigation, repair, verification, and resolution. Incidents can include comments, repair records, and approval history.
- **Persistent notifications:** a database-backed inbox with unread/read state, delivery status, retry history, deduplication, and per-user preferences. Optional email and Web Push adapters are loopback-only test collectors; no external provider is configured by default.

### Plan and review maintenance

- **Maintenance workspace:** compliance and expenditure summaries, preventive plans, work orders, a calendar, device history, checklists, parts, and costs.
- **Maintenance safety:** readiness checks and verification/approval steps protect redundancy-sensitive operations. Completing a work order does not by itself authorize an equipment state change.
- **Replacement recommendations:** evidence-linked suggestions based on confirmed recurring faults and recorded maintenance. Supervisors can approve or decline with a note; the system does not automatically repair or replace equipment.
- **Reliability analytics:** availability, downtime, fault episodes, MTBF, MTTR, MTTD, MTTA, failover results, recurring faults, and recorded maintenance costs. Historical demonstration data is labelled and kept separate from recorded simulation metrics.
- **Reports:** PDF and CSV exports for infrastructure health, incidents, diagnostics, reliability, maintenance, expenditure, recommendations, failover, and executive summaries.
- **Event history:** authorized users can review audited API actions with the actor, role, route, result, and UTC timestamp. Request bodies, credentials, and tokens are excluded.

### Administer and simulate

- **User management:** administrators create accounts and update account names, roles, and active status.
- **Simulation lab:** administrators control simulated device/system scenarios and pause or resume simulated heartbeats for demonstrations and testing.
- **Role-based access:** administrator, supervisor, and maintenance engineer permissions are enforced by the API, not only by the interface. Privileged approvals and failback actions require authorized roles; engineers work on assigned maintenance tasks.

## How the workflows connect

```text
Simulated telemetry and heartbeats
                 |
                 v
       Diagnostics and redundancy
                 |
                 v
        Alarms and incidents
                 |
                 v
   Investigation and maintenance
                 |
                 v
 Reliability analytics, reports, and recommendations
```

Equipment readings, alarms, failover events, incidents, and maintenance records describe the simulation. Weather observations come from an external public source. Recorded reliability metrics never include the separate historical demonstration dataset. Operational timestamps are displayed in UTC.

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

- **React, TypeScript, and Vite** provide the responsive operations console.
- **Express and Prisma** provide API validation, authentication, authorization, and database access.
- **PostgreSQL** stores durable accounts and operational history.
- **Redis and Socket.IO** share real-time events across API instances and coordinate background work. REST polling keeps current state available when the live stream is disconnected.
- **Nginx and Docker Compose** provide the local gateway and two-API demonstration stack.
- **GitHub Actions** runs regression checks, audits, browser workflows, builds, and Compose validation.

## Run with Docker Compose

Requirements: Docker Desktop or Docker Engine with the Compose plugin. In PowerShell, set three distinct random secrets before starting. Database and Redis passwords must be URL-safe and at least 32 characters. Do not commit these values.

```powershell
$env:AEROPULSE_JWT_SECRET = "replace-with-a-unique-random-secret-at-least-32-characters"
$env:AEROPULSE_DB_PASSWORD = "replace-with-a-different-url-safe-secret-at-least-32-characters"
$env:AEROPULSE_REDIS_PASSWORD = "replace-with-another-url-safe-secret-at-least-32-characters"
docker compose up --build -d
```

Compose applies database migrations, then starts PostgreSQL, Redis, two API instances, and the Nginx-hosted web app. To add the demonstration inventory of ten logical systems and twenty simulated devices to a fresh database, run the optional seed job:

```powershell
docker compose --profile demo-seed run --rm seed
```

Create the first administrator from your shell environment:

```powershell
$env:BOOTSTRAP_ADMIN_EMAIL = "admin@example.com"
$env:BOOTSTRAP_ADMIN_PASSWORD = "choose-a-unique-long-password"
docker compose exec -e BOOTSTRAP_ADMIN_EMAIL -e BOOTSTRAP_ADMIN_PASSWORD api-a npm run auth:bootstrap
```

Open [http://localhost:8080](http://localhost:8080), then sign in with that account. Use `docker compose ps` to check service health. `docker compose down` stops the stack and preserves its data volumes.

## Development and validation

The API and web app require Node.js 22.13 or later. Frontend commands from `apps/web`:

```powershell
npm ci
npm run lint
npm run test:unit
npm run test:audio
npm run test:e2e
npm run build
```

Backend build and regression tests from `apps/api`:

```powershell
npm ci
npm test
```

GitHub Actions runs the API regression, dependency audits, frontend lint and tests, Playwright browser workflows, production builds, and Docker Compose validation. See the CI badge at the top for the latest result.

## Repository guide

| Path | Contents |
| --- | --- |
| `apps/web/` | React console, UI tests, browser workflows, and production build |
| `apps/api/` | Express API, Prisma schema/migrations, simulation, and backend tests |
| `infrastructure/nginx/` | Reverse proxy and API failover routing |
| `packages/shared/` | Shared package code |
| `docs/` | Engineering reports, performance measurements, and browser screenshots |
| `docker-compose.yml` | Local PostgreSQL, Redis, API, and web stack |
| `.github/workflows/` | Continuous integration configuration |

## Further reading

- [Engineering report](docs/final-engineering-report.md)
- [Performance measurements](docs/performance-benchmark-2026-11-27.md)
- [Desktop and mobile screenshot gallery](docs/prompt-9-browser-review/)
