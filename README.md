# Multi-Stack Monorepo (Turbo + npm workspaces)

This repo contains:
- `apps/next-app` (Next.js)
- `apps/svelte-app` (SvelteKit + Vite)
- `apps/vite-app` (Vite + React)
- `packages/shared-utils` (shared utilities used by all apps)

## Install

```bash
npm install
```

## Run all apps with Turbo

```bash
npm run dev
```

## Run a single app

```bash
npm run dev:next
npm run dev:svelte
npm run dev:vite
npm run dev:codex
```

## Codex Real Usage Dashboard

The app `apps/codex-usage-dashboard` can fetch real account usage from OpenAI Organization APIs.

Set these environment variables before running:

```bash
OPENAI_ADMIN_KEY=your_admin_api_key
OPENAI_ORG_ID=org_xxx              # optional
OPENAI_PROJECT_ID=proj_xxx         # optional
```

Then run:

```bash
npm run dev:codex
```

## Build all

```bash
npm run build
```
