# PROJECT MEMORY

## Current State

- Backend foundation is implemented and verified (foundation phase complete).
- Current implementation phase: Foundation complete; awaiting module-by-module requests.
- Selected backend stack: Node.js (`>=22.5.0`, verified `v26.15.0`) + TypeScript (`7.1.2`) + Express (`4.22.3`) + `dotenv` (`17.4.2`) + SQLite via `node:sqlite` (`DatabaseSync`) + `tsx` (`4.23.16`) + `node:test`.
- Note: Prior `/docs/*.md` context files (`CONTEXT.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `API_CONTRACT.md`, `DATABASE.md`, `BUSINESS_RULES.md`) were not present in this repository at the start of foundation implementation.

## Completed

- `backend/` project structure, `package.json`, `tsconfig.json`, `tsconfig.build.json`, `.env.example`, `.gitignore`, and `README.md`.
- Centralized runtime configuration with validation (`src/config/env.ts`).
- Shared foundation types, error hierarchy, response envelope helpers, and structured JSON logger (`src/common/*`).
- SQLite connection lifecycle, ping probe, and transaction-wrapped SQL migration runner (`src/database/*`).
- Request ID/logging middleware, lightweight CORS middleware, 404 handler, and centralized error handler (`src/middleware/*`).
- Health (`GET /health`) and readiness (`GET /health/ready`) endpoints plus central API router at `/api/v1` (`src/routes/*`).
- Testable Express app factory (`src/app.ts`) and process bootstrap with graceful shutdown (`src/server.ts`).
- Root `tsconfig.json` updated to exclude `backend/` so frontend `npm run lint` remains isolated.
- Foundation test suite (17 tests across 5 suites) passing with `node:test`.

## In Progress

- None. All foundation items are complete.

## Important Decisions

- See `docs/DECISIONS.md` for full rationale: Express + TypeScript (`NodeNext`), built-in `node:sqlite` (zero native/external DB dependency), built-in `node:test` runner, standard JSON response envelope, `/api/v1` prefix, port `4000`, and hoisting shared packages from root `node_modules/`.

## Important Constraints

- Do not implement business modules or speculative database schemas during foundation work.
- Use `.js` extensions on relative imports in `backend/src` and `backend/tests` (`NodeNext` resolution).
- Do not use `baseUrl` in `backend/tsconfig.json` (removed in TypeScript 7.x).
- Keep frontend (`src/`) and root `package.json` untouched except root `tsconfig.json` excluding `backend`.
- On Windows PowerShell where script execution policy blocks `npm`, invoke `npm.cmd`.

## Known Issues

- `backend/package-lock.json` has not been generated separately because the foundation currently resolves dependencies from root `node_modules/` in an offline environment.
- No business tables or `backend/src/database/migrations/*.sql` files exist yet (by design for foundation phase).

## Next Actions

- Wait for explicit user request to implement the first business module (e.g., destinations catalog, stays, trip planner, or Gemini proxy).

## Important Files

- `backend/src/app.ts` — Express app factory for runtime and tests.
- `backend/src/server.ts` — Server startup, DB connect, and signal shutdown.
- `backend/src/config/env.ts` — Env loading and validation.
- `backend/src/database/connection.ts` — SQLite client lifecycle and ping probe.
- `backend/src/database/migrator.ts` — SQL migration runner (`schema_migrations` table).
- `backend/src/routes/index.ts` — Registration point for future module routers.
- `backend/src/routes/health.ts` — `/health` and `/health/ready` routes.
- `backend/src/common/errors.ts` — `AppError` hierarchy.
- `backend/src/common/response.ts` — Standard JSON response helpers.
- `backend/src/common/logger.ts` — Structured JSON logger.
- `backend/README.md` — Setup, commands, and module conventions.
