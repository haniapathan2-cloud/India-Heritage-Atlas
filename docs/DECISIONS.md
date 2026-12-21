# Architecture & Foundation Decisions

Prior `/docs/DECISIONS.md` did not exist in the workspace; this file records decisions made during backend foundation setup.

## ADR-001: Express + TypeScript (`NodeNext`) ESM Backend
- **Decision:** Build `backend/` using Express 4, TypeScript 7, and `tsx` (already installed in root `package.json`), compiling via `tsc -p tsconfig.build.json` to `backend/dist/`.
- **Rationale:** Reuses existing project dependencies without introducing duplicate frameworks or incompatible versions. Relative imports use `.js` extensions for native ESM compatibility in both `tsx` and `node dist/server.js`.

## ADR-002: SQLite via Built-In `node:sqlite`
- **Decision:** Use Node.js built-in `node:sqlite` (`DatabaseSync`, SQLite 3.54.1 on Node 26.15.0) for the database foundation, with a minimal `schema_migrations` SQL migration runner.
- **Rationale:** No external database server (`psql`, `mongod`, `mysql`, `sqlite3`) is installed in the environment, and `node:sqlite` requires zero native addons or extra dependencies while supporting persistent WAL files and `:memory:` test databases. Database access is isolated in `backend/src/database/` so future migration to Postgres or another DB stays localized.

## ADR-003: Built-In `node:test` Test Runner
- **Decision:** Use `node:test` + `node:assert/strict` executed via `tsx --test`.
- **Rationale:** Fast, deterministic, and zero additional test dependencies. Tests start ephemeral HTTP servers on port `0` using `startTestServer()`.

## ADR-004: API Prefix, Port, and Response Envelope
- **Decision:** Mount future business modules under `API_PREFIX` (default `/api/v1`) and expose infrastructure probes at `GET /health` and `GET /health/ready`. Default port is `4000` (avoiding Vite on `3000`). Use `{ success, data | error, meta }` JSON envelopes across all responses.
- **Rationale:** Consistent contract for error handling, request tracing (`X-Request-Id`), and future frontend integration.

## ADR-005: Dependency Resolution & Root `tsconfig.json` Isolation
- **Decision:** Keep `backend/package.json` accurately declaring backend dependencies and scripts while resolving installed packages from root `node_modules/`. Exclude `backend` from root `tsconfig.json`.
- **Rationale:** Avoids offline install failures and prevents backend Node types from interfering with frontend `npm run lint` (`tsc --noEmit`).

## ADR-006: TypeScript 7 Configuration
- **Decision:** Omit `baseUrl` and `paths` in `backend/tsconfig.json`.
- **Rationale:** TypeScript 7.1.2 removed `baseUrl`, and `tsc` does not rewrite path aliases in emitted JavaScript.
