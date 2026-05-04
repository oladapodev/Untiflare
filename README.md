# Untiflare

- `web/` = React frontend (Vite + Untitled UI)
- root `src/` + `wrangler.jsonc` = Cloudflare Workers API (Hono + Chanfana)

## Why this structure

- Single repo with a flat split:
  - Root = API service and deployment config.
  - `web/` = frontend application.

## Install

```bash
/home/dev/.bun/bin/bun install
/home/dev/.bun/bin/bun install --cwd web
```

## Local run

```bash
# install all deps
/home/dev/.bun/bin/bun install
```

Run API on port 8787:

```bash
/home/dev/.bun/bin/bun run dev:api
```

Run frontend on port 5173:

```bash
/home/dev/.bun/bin/bun run dev:web
```

`dev:web` runs `predev:web`, which installs `web/` dependencies when needed.

To install frontend dependencies manually:

```bash
/home/dev/.bun/bin/bun run dev:web:deps
```

Run both together (foreground, one command):

```bash
/home/dev/.bun/bin/bun run dev:all
```

Run lint and type-check for both backend and frontend:

```bash
/home/dev/.bun/bin/bun run lint
/home/dev/.bun/bin/bun run typecheck
```

If port `8787` is already in use, kill existing Wrangler workers first:

```bash
/home/dev/.bun/bin/bun run dev:stop
```

- API: `http://127.0.0.1:8787`
- Frontend: `http://127.0.0.1:5173`

## OpenAPI / docs

```bash
/home/dev/.bun/bin/bun run api:generate      # generate schema.json + web/src/api/contracts.ts
/home/dev/.bun/bin/bun run docs             # regenerate only schema.json
/home/dev/.bun/bin/bun run api:generate:types # regenerate typed web contract only
```

- Docs UI: `http://127.0.0.1:8787/docs`
- OpenAPI JSON: `http://127.0.0.1:8787/openapi.json`

## Environment

`web` reads `VITE_API_BASE_URL` to point at the backend. Put it in `web/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8787
```

## API endpoints

- `GET /` root status
- `GET /health`
- `GET /api/hello`
- `POST /api/registrations` (with validation + sanitization)

## Validation and serialization

- Zod schemas in `src/index.ts` validate all incoming request bodies.
- Chanfana generates OpenAPI schema and request/response types.
- Frontend uses generated `web/src/api/contracts.ts` with `openapi-fetch` for typed request builders.
- Frontend uses TanStack Query hooks in `web/src/api/hooks.ts` for health/hello/registration endpoint calls.

## Testing

```bash
/home/dev/.bun/bin/bun run test:api
```

Tests in `src/index.test.ts` cover every API endpoint:

- Root, health, hello, registration validation + success path
- Registration endpoint (primary template API flow)
- OpenAPI JSON endpoint and `/docs`
