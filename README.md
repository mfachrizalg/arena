# Fresh Consultant: Katalog Pelatihan

Public training catalog for PT Fresh Galang Mandiri (K3 occupational safety training). Visitors browse trainings, open a detail page, and submit a three-step registration. Admins sign in at `/admin` to review registrations, which appear in realtime.

**Stack:** Next.js 16.5 (App Router, `cacheComponents`) · React 19 · Tailwind CSS 4 + shadcn/ui · Supabase (Postgres, Auth, Realtime) · Zod 4 · React Hook Form · Motion · Sonner · Vitest · Playwright

## Setup

Requirements: Node.js 26 (this repo was built on 26.10.0), pnpm 12.8.1 (set in `package.json`), Docker (local Supabase runs in containers).

1. `pnpm install`
2. `pnpm exec supabase start` (first run pulls the Supabase images)
3. `pnpm exec supabase status -o env`, then copy the values into `.env.local` (see [Environment](#environment))
4. `pnpm db:reset` resets the local database to the migrations and seed data, then creates the demo admin
5. `pnpm dev`, then open http://localhost:3000

## Environment

Create `.env.local` (git-ignored):

```bash
NEXT_PUBLIC_SUPABASE_URL=<API_URL>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<PUBLISHABLE_KEY>
SUPABASE_SECRET_KEY=<SECRET_KEY>
```

| Variable | Used by |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase clients in the app, server and browser. Publishable key only; row-level security limits what it can do. |
| `SUPABASE_SECRET_KEY` | `scripts/create-admin.mts` only. Never imported from `src/`. |
| `VERCEL_PROJECT_PRODUCTION_URL` | Set by Vercel on every deployment. Sets the site origin for the sitemap and metadata. Unset locally, so the origin falls back to `http://localhost:3000`. |

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build`, `pnpm start` | Production build and server |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | Playwright tests on desktop Chrome and Pixel 7. Needs local Supabase running and seeded. Starts its own server (`pnpm build && pnpm start`) on port 3000, so port 3000 must be free. First run: `pnpm exec playwright install chromium`. |
| `pnpm db:reset` | `supabase db reset`, then creates the demo admin |
| `pnpm assets` | Crops the brand and hero images with `scripts/crop-assets.py` (needs Python 3 with Pillow and NumPy) |

## Admin

- `/admin` requires sign-in. Signed-out visitors go to `/admin/masuk`.
- Public sign-up is off (`enable_signup = false` in `supabase/config.jsonc`). Create admin accounts with the script:

```bash
node --env-file=.env.local scripts/create-admin.mts <email> <password> [--demo]
```

It sets `app_metadata.role = 'admin'`. `--demo` also sets `app_metadata.demo = true`.

### Demo admin

Created by `pnpm db:reset` on the local database, and on the production database during setup.

| | |
|---|---|
| Email | `demo.admin@example.com` |
| Password | `X5gQc6sCMxfPPFDpQp` |

> **Warning:** anyone with these credentials sees submitted data — don't enter real personal data.

## Tests

- `pnpm test`: catalog URL parameters, date formatting, pagination, phone normalization, registration validation, wizard draft storage.
- `pnpm test:e2e`: catalog to registration, the three-step wizard, the command palette, and admin sign-in, search, status change and undo.

## Deploy

Production runs on Vercel (project `fresh-consultant`, https://fresh-consultant-six.vercel.app) against a hosted Supabase project in `ap-southeast-1`. Sign-ups are off there.

Set up once:

1. Migrations and seed: `supabase db push --remote=<project-ref> --include-seed --yes`, with the database password via `--password`.
2. Sign-ups off: push the auth flag only: `supabase config push --remote=<project-ref> --workdir <dir> --yes`, where `<dir>/supabase/config.jsonc` declares just `"auth": { "enable_signup": false }`. Never push the full local `supabase/config.jsonc`: its `site_url` and redirect URLs point to localhost.
3. Demo admin: `node --env-file=<file> scripts/create-admin.mts <email> <password> --demo`, where `<file>` sets `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY` (from `supabase projects api-keys --reveal`).
4. Vercel env: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for production and preview; `CRON_SECRET` for production (sensitive). `SUPABASE_SECRET_KEY` is not stored on Vercel.
5. `vercel.json` calls `/api/keepalive` daily at 03:00 UTC. It needs `CRON_SECRET`.

Deploys: a push to `master` deploys production (Vercel Git integration, production branch `master`). Other branches get previews. Manual fallback: `vercel deploy --prod` from `master`. `vercel.json` pins `framework: nextjs`; without that pin the project used preset Other, served `public/`, and every route 404'd. `.vercelignore` keeps env files and local notes out of CLI uploads.

Known: `supabase projects api-keys` masks `sb_secret_` keys (characters after the first 15 are `·`) unless you pass `--reveal`. An earlier 401 "Invalid API key" came from the masked value. The app does not read a secret key at runtime.

## Design deviations

The UI follows three design frames: catalog, training detail, and registration step 1. These are the deliberate differences:

- Removed the "Sertifikasi" chip.
- Copy fixes, and required-field changes for "Kelompok Inti".
- Sidebar "Judul Pelatihan" is read-only, because the page already knows the training.
- Optional Jadwal select, and a per-row "Daftar" action.
- Online cards show "Online" in the city slot.
- Wizard steps 2–3 are invented; the design covers step 1 only.
- All mobile layouts are invented. The full desktop nav shows only at 1280 px and wider.
- Added a command palette (Ctrl/⌘K).
- Muted text is darkened to `#6B7280` for WCAG AA contrast.
- Footer social links point to each platform's home page until real URLs are provided.

## Known limitations

- The admin list shows the newest 200 registrations. No pagination yet.
- Unknown training slugs return HTTP 200 with a not-found page (soft 404).
- Public static pages set only a title; descriptions inherit the root description.
- `pnpm test:e2e` prints six `Date.now()` errors for `/admin` during its build step. The build still succeeds. A fresh-clone `pnpm build` did not print them. Cause not fixed.
