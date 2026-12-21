# India Heritage Atlas — Backend Foundation

## Overview

This directory contains the shared backend foundation for India Heritage Atlas. It provides application configuration, Express bootstrap and graceful shutdown, SQLite connection and migration infrastructure, centralized error handling, structured JSON logging, health/readiness endpoints, API route registration, and foundation tests.

No business modules, domain schemas, or feature APIs are implemented yet.

## Technology Stack

- **Runtime:** Node.js `>=22.5.0` (verified on `v26.15.0`), ESM (`"type": "module"`)
- **Language:** TypeScript (`7.1.2`)
- **Web Framework:** Express (`4.22.3` resolved from root `node_modules`)
- **Configuration:** `dotenv` (`17.4.2`)
- **Database:** SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`)
- **Dev Execution:** `tsx` (`4.23.16`)
- **Testing:** Node.js built-in test runner (`node:test`) + `node:assert/strict` executed through `tsx --test`

## Directory Structure

```text
backend/
  src/
    config/
      env.ts              # Environment loading and strict startup validation
    database/
      connection.ts       # SQLite connection lifecycle, pragmas, and ping probe
      migrator.ts         # Transaction-wrapped SQL migration runner (schema_migrations table)
      migrate.ts          # CLI entrypoint for npm run db:migrate
    common/
      errors.ts           # AppError base class and foundation error subclasses
      logger.ts           # Structured JSON logger with level filtering and child scopes
      response.ts         # Standard success/error response envelope helpers
      types.ts            # Shared foundation types
    middleware/
      cors.ts             # Origin allowlist CORS headers middleware
      errorHandler.ts     # Centralized Express error handler
      notFoundHandler.ts  # 404 forwarding middleware
      requestLogger.ts    # X-Request-Id propagation and request completion logging
    routes/
      health.ts           # GET /health and GET /health/ready
      index.ts            # Central API router mounted at API_PREFIX (/api/v1)
    app.ts                # Testable Express app factory (no port binding)
    server.ts             # Process bootstrap, DB connect, listen, graceful shutdown
  tests/
    foundation/           # Focused tests for config, logger, DB, health, errors
  .env.example
  .gitignore
  package.json
  tsconfig.json
  tsconfig.build.json
```

## Prerequisites

- Node.js `>=22.5.0` (for built-in `node:sqlite`)
- npm (on Windows PowerShell with restricted execution policy, use `npm.cmd`)

## Installation

Dependencies currently resolve from the repository root `node_modules/` (no duplicate install required when working inside the monorepo root):

```bash
# From repo root (already installed)
npm install
```

To install `backend/` standalone later, run `npm install` inside `backend/` to generate a `backend/package-lock.json`.

## Configuration

Copy `backend/.env.example` to `backend/.env` and adjust values for local development:

| Variable | Default | Notes |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test`, or `production` |
| `HOST` | `127.0.0.1` | Bind host |
| `PORT` | `4000` | Port `1..65535` (avoids Vite frontend on `3000`) |
| `API_PREFIX` | `/api/v1` | Normalized non-root prefix for future module routes |
| `DATABASE_URL` | `./data/atlas.sqlite` | SQLite path relative to `backend/`, or `:memory:`. Required (and must be persistent) when `NODE_ENV=production`. Defaults to `:memory:` in `test`. |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error`, or `silent`. Defaults to `silent` in `test`. |
| `CORS_ORIGIN` | `http://localhost:3000` | Comma-separated origins or `*`; leave blank to disable. |
| `SHUTDOWN_TIMEOUT_MS` | `10000` | Graceful shutdown force-exit deadline in ms |

## Running Locally

Run commands from inside `backend/` (use `npm.cmd` on Windows PowerShell if script execution policy blocks `npm`):

```bash
npm run dev        # Start with file watch (tsx watch src/server.ts)
npm run build      # Compile TypeScript to backend/dist/
npm start          # Run compiled production server (node dist/server.js)
npm run typecheck  # Run TypeScript type check without emitting
```

### Foundation Endpoints

- `GET /health` — liveness check (`200`, `{ success: true, data: { status: "ok", environment, uptimeSeconds }, meta }`)
- `GET /health/ready` — database readiness check (`200` with SQLite ping latency when connected; `503 DATABASE_UNAVAILABLE` otherwise)

## Database

The foundation uses SQLite via Node's built-in `node:sqlite` (`DatabaseSync`). File-backed databases enable `WAL` journaling, `foreign_keys = ON`, and `busy_timeout = 5000`. Parent directories are created automatically.

Run migrations (currently ensures only the `schema_migrations` metadata table; no business tables exist yet):

```bash
npm run db:migrate
```

Place future numbered SQL migrations in `backend/src/database/migrations/` (for example `001_create_destinations.sql`). They are executed lexicographically inside transactions and tracked in `schema_migrations`.

## Testing

```bash
npm test        # Run foundation tests (tsx --test tests/foundation/*.test.ts)
npm run test:watch
```

## API Conventions & Future Modules

- **API prefix:** `/api/v1` (configurable via `API_PREFIX`)
- **Success envelope:** `{ "success": true, "data": ..., "meta": { "requestId": "...", "timestamp": "..." } }`
- **Error envelope:** `{ "success": false, "error": { "code": "...", "message": "...", "details": ... }, "meta": { "requestId": "...", "timestamp": "..." } }`
- **Relative imports:** Use `.js` extensions on relative TypeScript imports (`NodeNext` module resolution) so both `tsx` and compiled `dist/*.js` execute natively.
- **Adding a module:** Create `backend/src/modules/<module-name>/` with only the layers the module needs (e.g., `routes.ts`, `controller.ts`, `service.ts`, `repository.ts`, `types.ts`), then register its router inside `backend/src/routes/index.ts`.
