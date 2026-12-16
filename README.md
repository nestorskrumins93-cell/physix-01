# ⚛️ Physix

An interactive Latvian-language physics learning platform built with **Vite + TypeScript** on a **Laravel** backend. It includes 10 structured lessons, 9 interactive Canvas 2D simulations with built-in formula calculators, adaptive quizzes, an offline physics tutor, cloud progress sync via a Laravel backend, and a **Physix Pro** paywall.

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
- **Unified Profile Hub (`#/profils`) — Settings, Cloud Sync, Physix Pro & Achievements**: Local progress (`localStorage` key `fizikalv:v2`), optional account + cloud sync (Laravel), Physix Pro subscription view (`#/abonements`), and achievement badges (`#/sasniegumi`) combined into one tabbed page.

## Getting Started (Laravel)

Requires **PHP 8.3+**, **Composer** and **Node.js 20+**.

```bash
composer run setup     # .env, key, SQLite DB + migrations, npm install, npm run build
php artisan serve      # http://localhost:8000  (run `npm run dev` alongside for hot reload)
php artisan test       # backend tests (also run on GitHub Actions)
```

Admin: set `ADMIN_EMAIL` in `.env` (comma-separated). The admin must confirm their email before `#/admin` works.
Without a browser: `php artisan pro email@example.com 3` (or `--nonemt`).
Purchase link: `VITE_PURCHASE_URL` in `.env`.

Moving users from Supabase (once): put the Supabase connection string in `SUPABASE_DB_URL`, then `php artisan supabase:importet`. It copies accounts (passwords keep working), Pro status and progress; running it twice is safe.

## Backend (Laravel)

| File | Purpose |
|---|---|
| `routes/web.php` | All routes: app page, login/register/password reset, `/api/progress`, `/api/me/premium`, `/api/admin/*` |
| `app/Models/User.php` | `premium`, `premium_lidz`, `stripe_klients`; Pro and admin rules (`irPro`, `pieskirtPro`, `irAdmins`) |
| `app/Http/Controllers` | `Auth/*` (session login), `ProgressController`, `AdminController` |
| `resources/views/lietotne.blade.php` | App shell (was `index.html`); passes the user to `window.PHYSIX` |
| `config/physix.php` | Admin emails from `ADMIN_EMAIL` |
| `tests/Feature` | Accounts, progress, Pro/admin |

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
| `src/modules/account.ts` | Laravel session login, cloud progress merge, and Pro status |
| `src/modules/app.ts` | Hash router (`#/`), dashboard, filterable topic catalog, and unified profile hub (`#/profils`) |

## Extending Content

- **Add a question**: Add entries to `bank` or `formulaQs` in `src/data/questions.ts` (keep the correct answer first; the quiz engine shuffles options).
- **Add a formula**: Append to `formulas` in `src/modules/calc.ts`.
- **Add a simulation**: Add a `SimDef` to `sims` / `simEQ` in `src/modules/sims.ts` (or call `registerSim()`).
- **Add a topic**: Add a `StandardLessonDef` in `src/lessons/catalogLessons.ts` or build a custom `TopicDef` module and append it to `topics` in `src/modules/lessons.ts`.
