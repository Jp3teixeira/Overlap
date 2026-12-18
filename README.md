# Overlap

A web app for youth football coaches: an exercise library and training-session planner. Built for **the phone, on the pitch, with little patience**: every screen has to make sense in two seconds and work with one hand.

Exercise library with the pitch drawn on screen, and session planning with a time bar. Light and dark mode.

> The screenshots use made-up data and predate the 2026-12-16 clean-up (the squad and match features no longer exist).

| Training session                                                                                             | Exercise (pitch)                                                                                          |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/treino-plantel-light.png" width="240" alt="Training plan with time bar"> | <img src="docs/screenshots/exercicio-light.png" width="240" alt="An exercise drawn on a half pitch"> |
| <img src="docs/screenshots/treino-plantel-dark.png" width="240" alt="The same plan in dark mode">  | <img src="docs/screenshots/exercicio-dark.png" width="240" alt="Exercise in dark mode">               |

## What's interesting

- **Pitch editor in plain SVG, no libraries.** An exercise is stored as JSON (`{ field, pieces, arrows, zones }`) validated with Zod, in pitch coordinates. The same component renders the list thumbnail, the large view and the editor, which layers pointer events on top (drag, rotate mini-goals to any angle, pass, run, dribble and shot arrows, undo). See `src/features/exercises`.
- **Session time bar.** One segment per exercise, proportional to its minutes, against the target duration. Pure functions with tests (`src/features/training/minutes.ts`).
- **Team isolation in the database, not just in the app.** Row Level Security on every table and composite foreign keys `(team_id, id)`, so a record from one team can never point to another team's record. Private image bucket with 1-hour signed URLs. See `docs/DATABASE.md`.
- **Next.js 16 with Cache Components.** The page shell is static and data streams in inside `<Suspense>`. Server Actions always follow the same order (validate, authenticate, write, refresh) and return a typed `ActionResult`, without throwing expected errors to the client.
- **No theme flash.** Automatic (follows the phone), light or dark; a script in `<head>` applies the theme before first paint. Components only use colour tokens.
- **Weekly encrypted database backup** (GitHub Actions, `pg_dump` + `gpg`), because Supabase's free plan doesn't back up.
- **Built for phones:** 44 px touch targets, 16 px inputs (no zoom on iOS), forms in bottom sheets, installable on the home screen.

## Stack

Next.js 16 (App Router), strict TypeScript, Tailwind CSS v4, Radix/Vaul (shadcn/ui-style components), Supabase (Postgres, Auth, Storage) via `@supabase/ssr`, Zod, Vitest, Vercel. Variable Archivo font, self-hosted.

## Running it

```bash
cp .env.example .env.local   # Supabase project URL and publishable key
npm install
npm run dev                  # http://localhost:3000
npm run lint
npm run typecheck
npm run test
npm run build
```

The schema lives in `supabase/migrations/` (source of truth) and the RLS tests in `supabase/tests/rls_smoke.sql`. Only the URL and the publishable key exist on the client; the secret key never goes into the code.

## Docs

`docs/PRD.md` (product), `docs/DESIGN.md` (visual), `docs/DATABASE.md` (data, security and backups), `docs/ROADMAP.md` (tasks). Context for AI agents: `AGENTS.md`. The UI is in Portuguese (pt-PT); code and database are in English.
