# AeroPulse

[![CI](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DishantSaini55/AeroPulse/actions/workflows/ci.yml)

**Aviation infrastructure monitoring and incident response simulation.**

[Open the live demo](https://aeropulse.eastasia.cloudapp.azure.com/)

> AeroPulse uses simulated equipment data. It is not connected to airport operations and must not be used for aviation decisions.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| ![Desktop overview](docs/prompt-9-browser-review/overview-desktop.png) | ![Mobile overview](docs/prompt-9-browser-review/overview-mobile.png) |

## What it does

- Shows simulated equipment health, telemetry, heartbeat status, and failover.
- Supports alarms, incidents, maintenance workflows, and durable notifications.
- Provides reliability reports, analytics, and real-time updates.

## Stack

React, TypeScript, Vite, Express, Prisma, PostgreSQL, Redis, Socket.IO, Docker Compose, and Nginx.

## Run locally

Requires Node.js 22.13+ and Docker Compose. In PowerShell, set three unique secrets, then start the stack:

```powershell
$env:AEROPULSE_JWT_SECRET = "use-a-unique-secret-at-least-32-characters-long"
$env:AEROPULSE_DB_PASSWORD = "use-a-different-url-safe-secret"
$env:AEROPULSE_REDIS_PASSWORD = "use-another-url-safe-secret"
docker compose up --build -d
```

Open [http://localhost:8080](http://localhost:8080). `docker compose down` stops services and preserves database volumes.

## Checks

CI runs backend regression, dependency audits, frontend lint and tests, Playwright, production builds, and Compose validation. To run frontend checks from `apps/web`:

```powershell
npm.cmd run lint
npm.cmd run test:unit
npm.cmd run test:audio
npm.cmd run test:e2e
npm.cmd run build
```

## Reports

- [Engineering report](docs/final-engineering-report.md)
- [Performance measurements](docs/performance-benchmark-2026-11-27.md)
- [All browser screenshots](docs/prompt-9-browser-review/)
