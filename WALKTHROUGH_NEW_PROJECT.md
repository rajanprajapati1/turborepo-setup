# Walkthrough: Set Up a New Project in This Turborepo

This repo uses `npm workspaces` + `turbo`.

## 1) Create a new app folder

Pick a folder name and create it under `apps/`.

Example:

```bash
mkdir apps/my-new-app
```

## 2) Add `package.json` for the new app

Create `apps/my-new-app/package.json`.

Use this template (React + Vite example):

```json
{
  "name": "@repo/my-new-app",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port 3005",
    "build": "vite build",
    "preview": "vite preview --port 3005",
    "lint": "echo \"No lint configured\""
  },
  "dependencies": {
    "@repo/shared-utils": "*",
    "@repo/shared-blog": "*",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.4",
    "vite": "^5.3.4"
  }
}
```

## 3) Add minimal app files

Create these files:

- `apps/my-new-app/index.html`
- `apps/my-new-app/src/main.tsx`
- `apps/my-new-app/tsconfig.json`
- `apps/my-new-app/vite.config.ts`

You can copy from `apps/vite-app` and then edit the app title/content.

## 4) Install dependencies from repo root

From `F:\rajan_files\muti-pro`:

```bash
npm install
```

Because root `package.json` already has:

```json
"workspaces": ["apps/*", "packages/*"]
```

your new app is auto-detected.

## 5) Add a root shortcut script (optional but recommended)

In root `package.json`, add a script like:

```json
"dev:my-new-app": "npm run dev -w @repo/my-new-app"
```

## 6) Run the new app

From repo root:

```bash
npm run dev:my-new-app
```

Or run all apps in parallel:

```bash
npm run dev
```

## 7) Build check

```bash
npm run build
```

Turbo already picks it up because it runs each workspace task:

- `build`
- `dev`
- `lint`

based on `turbo.json`.

## 8) Import shared packages in the new app

Example:

```ts
import { ... } from "@repo/shared-utils";
import "@repo/shared-blog/theme.css";
```

## Common issues

- Workspace not found:
  - Ensure app `name` matches the `-w` value exactly.
- Port conflict:
  - Change `--port` in app scripts.
- Missing module:
  - Run `npm install` again from root.

## Quick copy pattern

Fastest path is cloning `apps/vite-app` into `apps/my-new-app`, then update:

- package name (`@repo/my-new-app`)
- dev/preview port
- app title and UI text
