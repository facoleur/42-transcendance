# Concord — Next.js frontend

## Prerequisites

- Node.js 22+
- npm

## Install dependencies

```bash
npm install
```

## Running the dev server

The frontend requires **three processes** running in parallel:

| Process          | Command                               | Port |
| ---------------- | ------------------------------------- | ---- |
| Next.js app      | `npm run dev`                         | 3000 |
| JSON mock API    | `npx json-server db.json --port 3001` | 3001 |
| Socket.io server | `npx tsx src/server.ts`               | 3002 |

Open three terminals in `frontend/` and start each one.

Then open **http://localhost:3000**.

## Environment variables

Copy `.env.local` and fill in the values:

```bash
cp .env.local .env.local   # already present, just check the values
```

| Variable               | Default                 | Description                                      |
| ---------------------- | ----------------------- | ------------------------------------------------ |
| `NEXT_PUBLIC_BASE_URL` | `http://localhost:3001` | json-server base URL (browser-side)              |
| `AUTH_SECRET`          | —                       | NextAuth secret, generate with `npx auth secret` |

> `JSON_SERVER_URL` is only needed for the socket server in Docker (see below).

## Docker (all services at once)

From the **repo root**:

```bash
# First run or after any change
docker compose up --build

# Subsequent runs
docker compose up
```

No extra configuration needed — required env vars are in the root `.env` file.
Port mapping is identical to local dev: 3000, 3001, 3002 on `localhost`.

## Project structure

```
frontend/
├── public/
├── src/
│   ├── app/              # Next.js App Router pages & layouts
│   ├── components/
│   │   ├── ui/           # Base UI primitives (shadcn)
│   │   └── *.tsx         # Feature components
│   ├── hooks/            # React Query hooks + socket hook
│   ├── services/         # API client & query definitions
│   ├── lib/              # Utilities, socket context
│   ├── i18n/
│   │   └── messages/     # en/*.json translation files
│   ├── types/            # Shared TypeScript types
│   └── server.ts         # Socket.io server (run separately)
├── db.json               # json-server mock database
├── Dockerfile
├── Dockerfile.socket
└── Dockerfile.jsonserver
```

## Conventions

**Components**

- Dumb by default — no data fetching, no business logic
- Side effects only in hooks

**i18n**

- Split `[locale].json` by feature/page under `messages/`
- Regenerate types after editing messages:
  ```bash
  node scripts/generate-i18n-types.mjs
  ```

## Tools

=======
| | |
|---|---|
| Next.js 16 + React 19 | Framework |
| Tailwind CSS v4 | Styling |
| shadcn/ui | Component library |
| Tabler Icons | Icon library |
| TanStack Query | Server state |
| TanStack Virtual | Virtualised lists |
| next-intl | Internationalisation |
| Socket.io | Real-time messaging |
| ESLint + Prettier | Linting & formatting |
