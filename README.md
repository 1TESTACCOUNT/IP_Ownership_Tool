# Who owns my IP?

Who owns my IP? is a free, anonymous decision-tree tool for students, researchers, and staff at UK universities. It provides general guidance about intellectual property ownership and is not legal advice.

The app is a standalone TypeScript monorepo. It does not require Replit and can be developed with Claude or any other local coding environment.

## Stack

- React, Vite, Tailwind CSS, Framer Motion, and Wouter
- Express API with OpenAPI-first code generation
- PostgreSQL with Drizzle ORM
- pnpm workspaces

## Requirements

- Node.js 20 or newer
- pnpm 10 or newer
- PostgreSQL 14 or newer

## Local development

1. Install dependencies:

   ```bash
   corepack enable
   pnpm install
   ```

2. Create a local environment file and set a PostgreSQL connection string:

   ```bash
   cp .env.example .env
   ```

3. Create/update the database tables:

   ```bash
   pnpm db:push
   ```

4. Start the API and frontend in separate terminals:

   ```bash
   pnpm dev:api
   pnpm dev:web
   ```

   The frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:8080`. The API health endpoint is available at `http://localhost:8080/api/healthz`.

## Production build

Build all packages:

```bash
pnpm build
```

The frontend static files are written to `artifacts/tto-checker/dist/public`. Serve that directory from any static host with a history fallback to `index.html`.

Run the API as a separate Node service:

```bash
NODE_ENV=production PORT=8080 pnpm --filter @workspace/api-server start
```

For a separate frontend and API domain, set `VITE_API_URL` before building the frontend:

```bash
VITE_API_URL=https://api.example.com pnpm --filter @workspace/tto-checker build
```

Then set `CORS_ORIGIN` on the API to the frontend origin, for example `https://app.example.com`. If both services share an origin, leave `VITE_API_URL` blank and reverse-proxy `/api` to the API service.

## Commands

```bash
pnpm typecheck                              # TypeScript checks
pnpm build                                  # Typecheck and build all packages
pnpm codegen                                # Regenerate API clients from OpenAPI
pnpm db:push                                # Apply the Drizzle schema to the configured database
pnpm --filter @workspace/tto-checker serve # Preview the built frontend
```

The OpenAPI document at `lib/api-spec/openapi.yaml` is the source of truth for the frontend hooks and server validation schemas. Run `pnpm codegen` after changing it; generated files under `lib/api-client-react/src/generated` and `lib/api-zod/src/generated` should not be edited manually.

## Environment variables

See `.env.example` for the complete list:

- `DATABASE_URL` — required by the API and database commands.
- `PORT` — API port; defaults to `8080`.
- `CORS_ORIGIN` — optional allowed browser origin for cross-origin API deployments.
- `VITE_API_URL` — optional public API base URL embedded in the frontend build.
- `VITE_API_PROXY_TARGET` — optional local Vite proxy target; defaults to `http://localhost:8080`.

Never commit `.env` files, database URLs, or other secrets.

## Repository layout

- `artifacts/tto-checker` — React frontend
- `artifacts/api-server` — Express API
- `lib/api-spec` — OpenAPI contract and code generation
- `lib/api-client-react` — generated React Query client
- `lib/api-zod` — generated server validation schemas
- `lib/db` — Drizzle database schema and connection