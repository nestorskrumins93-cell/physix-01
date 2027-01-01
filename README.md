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
- **Profile (`/profils`)**: progress, XP and achievements in `localStorage` (`fizikalv:v2`), saved to the account when signed in.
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

## Accounts

`api/index.ts` is the whole server: login ([Better Auth](https://better-auth.com)), emails (Resend), saved progress, Pro and admin. The browser part is `src/modules/account.ts`.

- **Database**: Supabase is used only as Postgres. All tables are in the schema `konti` (`supabase/konti.sql`), which the browser cannot reach. `supabase/konti-parcelsana.sql` copies the old Supabase Auth accounts there.
- **Environment variables** (Vercel, `/etc/physix.env` on the Oracle server, or `.env` locally): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, optional `ADMIN_EMAIL`; see `.env.example`.
- **Emails** are sent from `konts@physixlv.com`, so `physixlv.com` must be verified in Resend.
- **Admin**: sign in with the admin email and open `/admin`.

## Oracle server

`serveris/uzstadit.sh` prepares an empty Ubuntu server once: Node, Caddy (HTTPS and headers), firewall, services. After that `serveris/atjaunot.sh` checks `main` every 2 minutes and publishes new commits; a failed build leaves the old version running.

- Logs: `journalctl -u physix` (site), `journalctl -u physix-atjaunot` (updates).
- After changing files in `serveris/`, run `uzstadit.sh` again.

## Extending Content

- **Lesson**: edit `src/kursi/<topic>.md` and the lesson count in `src/data/kursi-saraksts.ts`. Add new lessons at the end of a topic: progress is stored by lesson number.
- **Simulation**: add a file to `src/simulacijas/`.
- **Exam problem**: `src/modules/uzdevumi.ts`.
- **Old lessons (`/tema/*`, `src/lessons/`)**: the first 10 topics, kept for old links and loaded only when opened. One is fully free; the other 9 are free for the first step (`ideala-gaze`: first two, see `freeSteps`) and complete with Pro.
