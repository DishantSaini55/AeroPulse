# AeroPulse on Render

This is the deployment runbook for the Render Blueprint in `render.yaml`. It provisions paid services when applied. No Render resources are created by this repository configuration alone.

## Before applying the Blueprint

1. Review the deployment changes and push the intended files to GitHub.
2. Wait for the `web-and-compose` and API GitHub Actions jobs to pass. The Blueprint uses `checksPass` for later automatic deploys.
3. In Render, choose **New > Blueprint**, connect `DishantSaini55/AeroPulse`, select `main`, and review the resources and charges before applying.
4. Keep all services in Singapore. The Blueprint keeps PostgreSQL and Key Value off the public internet, creates a 256-bit JWT secret, and connects services using private connection strings.

The initial Blueprint includes one public Nginx web service, a private API service scaled to two instances, managed PostgreSQL 16, and paid Redis-compatible Key Value storage. The API pre-deploy command applies Prisma migrations with `prisma migrate deploy`. Do not replace it with `prisma migrate dev`.

## First application setup

- No administrator or demo data is created automatically. If this is a simulated demo deployment, run the explicit Prisma seed once against this new Render database. Skip it for a clean database.
- Bootstrap the first administrator once with a unique password. Use Render's protected environment settings or Shell, then remove temporary bootstrap credentials immediately. Never use the local `.env` values.
- Add a custom domain in the Render web service after the initial `onrender.com` URL works. Configure the DNS records Render displays and wait for its managed TLS certificate.

## Verify after deploy

1. Open the `onrender.com` site and confirm the sign-in page loads.
2. Check `/api/v1/ready`, authenticate as the bootstrapped administrator, and verify the simulated dashboard.
3. Confirm Socket.IO updates, the persistent notification inbox, and bounded PDF generation through the same site origin.
4. Confirm both API instances are running and inspect web, API, PostgreSQL, and Key Value metrics/logs.
5. Configure and test PostgreSQL backups and a restore into a separate database before storing data you need to retain.

Email and Web Push adapters remain local-only; this Blueprint does not configure an external delivery provider. AeroPulse is a simulation, not an airport operations system.
