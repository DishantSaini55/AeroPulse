# AeroPulse

### Aviation infrastructure monitoring and incident response simulation

[![CI](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml)

[Live demo](https://aeropulse.eastasia.cloudapp.azure.com/) | [Screenshots](docs/prompt-9-browser-review/)

> **Simulation only.** AeroPulse is a portfolio project. Equipment readings are simulated; the application is not connected to airport systems and must not be used for operational or aviation decisions. Weather is a separate public observation.

## Overview

AeroPulse demonstrates how an operations team can monitor paired infrastructure, investigate simulated faults, coordinate maintenance, and review reliability evidence. It combines a React operations console with an authenticated API, durable PostgreSQL records, Redis-backed real-time delivery, and a two-instance Docker Compose deployment.

| Desktop | Mobile |
| --- | --- |
| ![AeroPulse operations overview on desktop](docs/prompt-9-browser-review/overview-desktop.png) | ![AeroPulse operations overview on mobile](docs/prompt-9-browser-review/overview-mobile.png) |

## Application functions

| Workspace | What it does |
| --- | --- |
| **Overview** | Summarizes logical services, simulated devices, active assignments, recent heartbeats, active alarms, the latest telemetry, and the external weather observation. Shows whether updates arrive over the live stream or REST polling. |
| **Infrastructure** | Search and filter devices by system or primary/standby role. Open a device to review its current health, heartbeat freshness, assignment, and recorded telemetry history. |
| **Redundancy** | Displays active and standby assignments, service availability, standby readiness, heartbeat policy, and durable failover history. The monitor can fail over to a healthy standby; a recovered primary requires an authorized manual failback. |
| **Fault diagnostics** | Presents rule-based findings with supporting telemetry, suspected causes, severity, service impact, and investigation steps. Authorized users can record a confirmed root cause. |
| **Alarm center** | Reviews active and resolved alarms. Acknowledgement is tracked per user and does not clear the underlying fault. Browser alarm audio requires an explicit user action and can be muted locally. |
| **Notifications** | Provides a persistent user inbox with unread counts, read state, delivery status, retry history, and per-user preferences. Event deduplication prevents repeated delivery of the same notification. |
| **Incidents** | Tracks work from detection through acknowledgement, assignment, investigation, repair, verification, and resolution. The record includes comments, ownership, repair details, and approval history. |
| **Maintenance** | Includes compliance and expenditure summaries, preventive plans, work orders, a calendar, checklists, parts and costs, verification, and device repair history. Safety checks gate maintenance actions that affect redundancy. |
| **Reliability analytics** | Calculates availability, downtime, fault episodes, MTBF, MTTR, MTTD, MTTA, failover results, recurring faults, and recorded maintenance cost. Historical demonstration data is clearly labelled and kept separate from recorded simulation metrics. |
| **Recommendations** | Groups confirmed failures into evidence-linked maintenance recommendations. Supervisors can approve or decline with a note; recommendations do not automatically repair or replace equipment. |
| **Reports** | Generates PDF and CSV reports for health, incidents, diagnostics, reliability, maintenance, expenditure, recommendations, failover, and executive summaries. Report filters and UTC periods are validated by the API. |
| **Event history** | Lets authorized users review audited API actions with actor, role, route, result, and UTC time. Credentials and request bodies are excluded from the audit record. |
| **Aviation weather** | Shows the latest available VIDP METAR from the public Aviation Weather Center, including freshness and source information. Weather observations are not simulated equipment data. |
| **User management** | Allows administrators to create accounts and update names, roles, and active status. |
| **Simulation lab** | Allows administrators to control simulated device or system scenarios and heartbeat pauses for demonstration and testing. |

### Roles and safeguards

The API enforces role-based access for administrator, supervisor, and maintenance engineer accounts. Administrators manage users and simulation controls. Supervisors and administrators handle privileged approvals and failback. Engineers record work assigned to them. Incident, alarm, maintenance, and recommendation histories remain database-backed; actions that require approval do not change equipment state automatically.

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

PostgreSQL is the durable source for accounts and operational history. Redis shares real-time events and coordinates background work between API instances. The browser uses REST as the source of current state and falls back to polling when its live connection is unavailable.

**Technology:** React 19, TypeScript, Vite, Express, Prisma, PostgreSQL 16, Redis 7, Socket.IO, Nginx, Docker Compose, and GitHub Actions.

## Run the demo locally

Requirements: Docker with the Compose plugin. The stack binds the web console to `127.0.0.1:8080`.

In PowerShell, set three distinct secrets before starting. Use random values; the database and Redis passwords must be URL-safe and at least 32 characters. Keep these values out of Git.

```powershell
$env:AEROPULSE_JWT_SECRET = "replace-with-a-unique-random-secret-at-least-32-characters"
$env:AEROPULSE_DB_PASSWORD = "replace-with-a-different-url-safe-secret-at-least-32-characters"
$env:AEROPULSE_REDIS_PASSWORD = "replace-with-another-url-safe-secret-at-least-32-characters"
docker compose up --build -d
```

The first start runs database migrations and starts PostgreSQL, Redis, two API instances, and the Nginx-hosted web app. Optionally load the demonstration inventory:

```powershell
docker compose --profile demo-seed run --rm seed
```

Create the first administrator by passing credentials through your shell environment:

```powershell
$env:BOOTSTRAP_ADMIN_EMAIL = "admin@example.com"
$env:BOOTSTRAP_ADMIN_PASSWORD = "choose-a-unique-long-password"
docker compose exec -e BOOTSTRAP_ADMIN_EMAIL -e BOOTSTRAP_ADMIN_PASSWORD api-a npm run auth:bootstrap
```

Open [http://localhost:8080](http://localhost:8080) and sign in with that account. `docker compose down` stops the containers and preserves the database volumes.

## Development and checks

Frontend commands from `apps/web`:

```powershell
npm ci
npm run lint
npm run test:unit
npm run test:audio
npm run test:e2e
npm run build
```

Backend regression and build commands from `apps/api`:

```powershell
npm ci
npm test
```

GitHub Actions runs backend regression, dependency audits, frontend lint and tests, Playwright workflows, production builds, and Docker Compose validation. The CI status badge above links to the workflow history.

## Project documentation

- [Engineering report](docs/final-engineering-report.md)
- [Performance measurements](docs/performance-benchmark-2026-11-27.md)
- [Desktop and mobile screenshot gallery](docs/prompt-9-browser-review/)
