# ⚛️ Physix

An interactive Latvian-language physics learning platform built with **Vite + TypeScript**. It includes 10 structured lessons, 9 interactive Canvas 2D simulations with built-in formula calculators, adaptive quizzes, an offline physics tutor, cloud progress sync via Supabase, and a **Physix Pro** paywall.

## Features

- **10 Physics Topics (`#/temas`)**:
  1. **Ko māca fizika?** *(Free)* — Physical bodies, matter, phenomena, branches of physics, units, scale reading, and an air-resistance mini-experiment.
  2. **Ideāla gāze un iekšējā enerģija** *(2 free intro steps, Pro)* — Gas model, constants, SI conversions, `pV = νRT`, degrees of freedom, and live particle simulation.
  3. **Kinemātika** *(1st part free, Pro)* — Motion, velocity, acceleration, free fall, and motion graphs.
  4. **Ņūtona likumi** *(1st part free, Pro)* — Inertia, `F = m·a`, weight, and action/reaction.
  5. **Darbs, enerģija, jauda** *(1st part free, Pro)* — Mechanical work, kinetic/potential energy, conservation, power, and efficiency.
  6. **Siltums un termodinamika** *(1st part free, Pro)* — Temperature, heat transfer, phase changes, internal energy, and heat engines.
  7. **Elektrība (Oma likums)** *(1st part free, Pro)* — Current, voltage, resistance, Ohm's law, series & parallel circuits, and electrical power.
  8. **Viļņi un skaņa** *(1st part free, Pro)* — Oscillations, pendulums, mechanical waves, and acoustics.
  9. **Optika** *(1st part free, Pro)* — Reflection, refraction, total internal reflection, lenses, and optical power.
  10. **Magnētisms un elektromagnētisms** *(1st part free, Pro)* — Magnetic fields, Ampère & Lorentz forces, electromagnetic induction, generators, and transformers.
- **9 Interactive Simulations (`#/simulacijas`)**: Free fall, uniform motion, Newton's 2nd law (all free), plus inclined plane, mathematical pendulum, light refraction, waves, series/parallel electrical circuits, and ideal gas (Pro), each paired with a live formula calculator.
- **Quizzes & Error Review (`#/uzdevumi`)**: Easy (free), Medium, and Hard (Pro) difficulty modes with optional countdown timers and topic-by-topic mastery breakdown.
- **Offline Physics Tutor (`#/skolotajs`)**: Answers conceptual questions at 3 depth levels and recognizes word problems typed in Latvian.
- **Unified Profile Hub (`#/profils`) — Settings, Cloud Sync, Physix Pro & Achievements**: Local progress (`localStorage` key `fizikalv:v2`), optional Supabase Auth + cloud sync (`progress` & `profili.premium`), Physix Pro subscription view (`#/abonements`), and achievement badges (`#/sasniegumi`) combined into one tabbed page.

## Getting Started

Requires **Node.js 20+**.

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

### Type Checking & Production Build

```bash
npm run lint   # TypeScript type check (tsc --noEmit)
npm run build  # Production bundle output to dist/
```

## Environment Variables & Purchases

Copy `.env.example` if overriding optional client/server settings:

- `VITE_PURCHASE_URL` — Subscription purchase URL (defaults to `https://jalatvia.lv/katalogs/physix`)

## Supabase Configuration

Authentication and cloud sync connect to Supabase in `src/modules/account.ts`:

- **Auth URL Configuration**: In Supabase Dashboard → **Authentication → URL Configuration**, set **Site URL** to `https://physix-01-two.vercel.app` and add `https://physix-01-two.vercel.app/**`, preview URLs, and `http://localhost:3000/**` under **Redirect URLs** so email verification and password reset redirects (PKCE flow) return to the app.
- **Database Tables**:
  - `public.progress` (`lietotajs_id`, `dati`, `atjaunots`) — stores synced user progress JSON with per-user RLS policies.
  - `public.profili` (`id`, `premium`, `premium_lidz`, `stripe_klients`) — stores subscription status; users have read-only access to their own `premium` flag while your Stripe webhook or backend admin API updates it server-side.
- **Admin 1-Month Pro Grant (`#/admin` & `/api/admin/*`)**:
  - Set `SUPABASE_SERVICE_ROLE_KEY` (and optional `ADMIN_EMAIL`, `ADMIN_SECRET`) in server environment variables (AI Studio Secrets or Vercel Environment Variables — never prefix with `VITE_`).
  - Optionally run `supabase/admin_premium.sql` in Supabase SQL Editor to add the `premium_lidz` column and `grant_premium_by_email` SQL helper.
  - Sign in with the admin email to access `#/admin` in the app, or call `POST /api/admin/grant-premium` with `{ "email": "user@example.com", "months": 1 }` and `x-admin-secret: <ADMIN_SECRET>`.

## Project Structure

| File / Folder | Purpose |
|---|---|
| `index.html`, `public/logo.svg`, `src/style.css` | App shell, vector icon, typography (`Plus Jakarta Sans` + `IBM Plex Mono`), and dark/light theme styles |
| `src/main.ts`, `src/types.ts` | Entry point and shared TypeScript interfaces |
| `src/core/store.ts` | Local state (`localStorage`), XP, streaks, cached theme palette, and toast notifications |
| `src/data/questions.ts` | Question bank and achievement definitions |
| `src/modules/calc.ts` | Formula solver, unit converter, and word-problem parser used by the offline tutor |
| `src/modules/tests.ts` | Dynamic problem generators, quiz engine, and error diagnostics |
| `src/modules/sims.ts` | Interactive simulations and Canvas 2D engine (`mountSim`) |
| `src/lessons/lesson1.ts` | Topic 1 (*Ko māca fizika?*) with interactive ruler and paper-drop experiment |
| `src/lessons/lesson2.ts` | Topic 2 (*Ideāla gāze un iekšējā enerģija*) and particle gas simulation |
| `src/lessons/catalogLessons.ts` | Topics 3–10 (*Kinemātika* through *Magnētisms*), simulation links, quizzes, and tutor entries |
| `src/modules/lessons.ts` | Topic registry, progress calculation, and step-by-step lesson renderer |
| `src/modules/tutor.ts` | Offline browser physics tutor |
| `src/modules/paywall.ts` | Physix Pro paywall gates, pricing section, and Demo Pro toggle |
| `src/modules/account.ts` | Supabase Auth, cloud progress merge, and `profili.premium` verification |
| `src/modules/app.ts` | Hash router (`#/`), dashboard, filterable topic catalog, and unified profile hub (`#/profils`) |

## Extending Content

- **Add a question**: Add entries to `bank` or `formulaQs` in `src/data/questions.ts` (keep the correct answer first; the quiz engine shuffles options).
- **Add a formula**: Append to `formulas` in `src/modules/calc.ts`.
- **Add a simulation**: Add a `SimDef` to `sims` / `simEQ` in `src/modules/sims.ts` (or call `registerSim()`).
- **Add a topic**: Add a `StandardLessonDef` in `src/lessons/catalogLessons.ts` or build a custom `TopicDef` module and append it to `topics` in `src/modules/lessons.ts`.
