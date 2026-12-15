# Group8

Next.js hackathon app for café quotes and underwriting, with a local PostgreSQL schema.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Local PostgreSQL

With Docker Desktop running, start the database from the project directory:

```powershell
docker compose up
```

Compose creates the database and applies pending Prisma migrations after PostgreSQL is healthy. The `migrate` service exits with code 0 when it finishes, and `db` keeps running. Use `docker compose up -d` for background mode and `docker compose logs migrate` to check the migration result.

For the Next.js app, copy `.env.example` to `.env` if you do not already have one. The example uses the Compose password for local development. With a custom password, set the same value in `POSTGRES_PASSWORD` and `DATABASE_URL`, percent-encoding special characters in the URL. In DBeaver, use host `127.0.0.1`, port `5433`, database `group8`, username `group8`, and the configured password.

After `git pull`, run `docker compose up -d` again to apply any newly committed migrations to your existing volume. If `prisma/schema.prisma` changed, run `npx prisma generate` to update the app client. Commit a new Prisma migration for schema changes or for shared data changes that must run on every database. Rows edited in DBeaver or by the app belong to that local database. To add the optional demo quotes, run the seed separately in PowerShell:

```powershell
Get-Content -Raw prisma/seed.sql | docker compose exec -T db psql -v ON_ERROR_STOP=1 -U group8 -d group8
```

With the app running, open `/api/health/database` to verify that Next.js can query the quote table. It returns `{"status":"ready"}` on success or HTTP 503 if the database or schema is unavailable.

## Underwriter API

For the local demo, run the optional seed to create the `underwriter@example.test` admin. Set `UNDERWRITER_EMAIL=underwriter@example.test` and a strong `UNDERWRITER_PASSWORD` of at least 16 characters in your private `.env`. Restart Next.js after editing it. This is a single configured demo login backed by the database role. See the [API reference](docs/api.md) for the login, queue, detail, decision, and customer endpoints.

The same seed creates `agent@example.test`. Set `AGENT_EMAIL=agent@example.test` and a strong `AGENT_PASSWORD` of at least 16 characters in `.env` to enable the local agent login. Admins assign cases from intake. The assigned agent forwards them with a note before an underwriter can decide.

Open `/agent` to sign in to the dashboard. Assigned cases and Incoming show pending referrals, Clients groups the agent's cases by customer, and Outgoing shows cases already forwarded and their handoff notes.

## Run the full demo

1. Start the database and sample cafés: `docker compose up -d`, `npm run db:migrate`, `npm run db:demo`. Run `npm run db:demo` again at any time to reset the sample cafés.
2. Start the app with `npm run dev`. Use separate browser windows for the customer (`/`), the agent (`/agent`) and the underwriter (`/underwriter`).
3. Customer: answer the questionnaire with a wooden building and a fryer, then select **Request review**.
4. Underwriter: open **New requests** and assign the agent.
5. Agent: refresh, write a note and forward the case.
6. Underwriter: open **Waiting cases**, chat with the agent, then accept, counter-offer or decline.
7. Customer: refresh the quote to see the decision, then buy.

## Scripts

- `npm run dev` — local development
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
- `npm test` — Vitest unit tests
