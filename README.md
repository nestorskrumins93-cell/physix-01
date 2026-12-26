# ⚛️ Physix

An interactive Latvian-language physics learning platform for grades 8–12, built with **Vite + TypeScript**. Live at https://physixlv.com.

## Features

- **Lessons (`/kurss`)**: 39 topics (3 of them extra, `P.*`) and 366 lessons from `src/kursi/*.md`, free.
- **Game layer (`src/modules/spele.ts`)**: topics are planets with a level map (colour = field of physics, ring = part 2 of a topic from a lower grade, size = number of lessons; set in `src/data/kursi-saraksts.ts`); lessons give 1–3 stars, a combo bonus and XP; the topic test is the boss (60 % wins the crown). Topic 11.2 has its own boss game (`src/modules/merkis.ts`, `/kurss/11.2/boss`).
- **Exams (`/eksameni`)**: a book whose pages turn as you scroll (bookmarks open a class at once), with class exams and topic tests with a 10-point grade, free. After each generated calculation: step-by-step solution (one free per exam, all with Pro) and a similar problem with new numbers (Pro).
- **Practice (`/trenins`, Pro)**: endless calculation problems, starting with the student's weakest exam topics.
- **Simulations (`/simulacijas`)**: 19 interactive simulations with calculators; 14 free, 5 with Physix Pro (listed in `src/data/simulacijas-saraksts.ts`; update `SIM_SKAITS` there when adding a simulation).
- **Formulas (`/formulas`)**: the 2026 exam formula sheet plus what only the 2008 sheet has (formulas, symbol list, astronomy constants, wave scale). Each formula opens its symbols, units, a calculator for any variable and its lesson. Data and solver: `src/data/formulas.ts`, self-check: `npx tsx src/data/formulas.check.ts`.
- **Notes (`/piezimes`)**: private notes with text, formulas and added lessons, saved as PDF through the browser's print dialog.
- **Profile (`/profils`)**: progress, XP and achievements in `localStorage` (`fizikalv:v2`), synced to Supabase when signed in.
- **Admin (`/admin`)**: grants and removes Physix Pro.

The build writes one HTML file per page (own title, description, canonical), `404.html` and `sitemap.xml` (see `vite.config.ts`). A new top-level page must be added there too.

## Getting Started

Requires **Node.js 20+**.

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

### Type Checking & Production Build

```bash
npm run lint   # TypeScript type check (also fails on unused variables)
npm test       # Self-checks: circuit solver, answer checking, formulas, exam problems
npm run build  # Production bundle output to dist/
```

## Environment Variables & Purchases

Copy `.env.example` if overriding optional client/server settings:

- `VITE_PURCHASE_URL` — Subscription purchase URL (defaults to `https://jalatvia.lv/katalogs/physix`)

## Supabase Configuration

Authentication and cloud sync connect to Supabase in `src/modules/account.ts`:

- **Auth URL Configuration**: In Supabase Dashboard → **Authentication → URL Configuration**, set **Site URL** to `https://physixlv.com` and add `https://physixlv.com/**`, preview URLs, and `http://localhost:3000/**` under **Redirect URLs** so email verification and password reset redirects (PKCE flow) return to the app.
- **Database Tables**:
  - `public.progress` (`lietotajs_id`, `dati`, `atjaunots`) — stores synced user progress JSON with per-user RLS policies.
  - `public.profili` (`id`, `premium`, `premium_lidz`, `stripe_klients`) — stores subscription status; users have read-only access to their own `premium` flag while your Stripe webhook or backend admin API updates it server-side.
- **Admin 1-Month Pro Grant (`/admin` & `/api/admin/*`)**:
  - Set `SUPABASE_SERVICE_ROLE_KEY` (and optional `ADMIN_EMAIL`, `ADMIN_SECRET`) in server environment variables (AI Studio Secrets or Vercel Environment Variables — never prefix with `VITE_`).
  - Optionally run `supabase/admin_premium.sql` in Supabase SQL Editor to add the `premium_lidz` column and `grant_premium_by_email` SQL helper.
  - Sign in with the admin email to access `/admin` in the app, or call `POST /api/admin/grant-premium` with `{ "email": "user@example.com", "months": 1 }` and `x-admin-secret: <ADMIN_SECRET>`.

## Extending Content

- **Lesson**: edit `src/kursi/<topic>.md` and the lesson count in `src/data/kursi-saraksts.ts`. Add new lessons at the end of a topic: progress is stored by lesson number.
- **Simulation**: add a file to `src/simulacijas/`.
- **Exam problem**: `src/modules/uzdevumi.ts`.
- **Old lessons (`/tema/*`, `src/lessons/`)**: the first 10 topics, kept for old links and loaded only when opened. One is fully free; the other 9 are free for the first step (`ideala-gaze`: first two, see `freeSteps`) and complete with Pro.
