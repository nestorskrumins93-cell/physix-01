# ⚛️ FizikaLV

Interaktīva fizikas mācību platforma latviešu valodā: teorija, simulācijas, formulu kalkulators, mērvienību pārveidotājs, testi un bezsaistes fizikas skolotājs. Progress tiek saglabāts pārlūkā (`localStorage`, atslēga `fizikalv:v2`) ar iespēju sinhronizēt mākonī caur Supabase kontu.

## Palaišana lokāli

Nepieciešams Node.js (v20+).

```bash
npm install
npm run dev
```

Lietotne būs pieejama adresē `http://localhost:3000`.

### Pārbaude un būvēšana

```bash
npm run lint   # TypeScript tipu pārbaude (tsc --noEmit)
npm run build  # Produkcijas saiņojums mapē dist/
```

## Publicēšana (GitHub Pages)

Tā kā lietotne izmanto **Vite + TypeScript**, pirms publicēšanas jāpalaiž `npm run build` un jāpublicē `dist/` mape (piemēram, izmantojot GitHub Actions darbplūsmu `actions/deploy-pages` pēc `npm ci && npm run build`).

## Failu struktūra

| Fails / Mape | Ko dara |
|---|---|
| `index.html`, `public/logo.svg`, `src/style.css` | Lietotnes čaula, ikona un tumšā/gaišā motīva stili |
| `src/main.ts`, `src/types.ts` | Ieejas punkts un kopīgie TypeScript tipi |
| `src/core/store.ts` | Glabātuve (`localStorage`), XP, dienu sērijas, kešotā tēmas palete, paziņojumi |
| `src/data/questions.ts` | Jautājumu banka un sasniegumi |
| `src/modules/calc.ts` | Formulu kalkulators, mērvienību pārveidotājs, teksta uzdevumu atpazīšana |
| `src/modules/tests.ts` | Uzdevumu ģeneratori, testu komponente un rezultātu analīze |
| `src/modules/sims.ts` | Interaktīvās simulācijas un optimizēts Canvas 2D dzinējs (`mountSim`) |
| `src/lessons/lesson1.ts` | 1. tēma: *Ko māca fizika?* |
| `src/lessons/lesson2.ts` | 2. tēma: *Ideāla gāze un iekšējā enerģija* + gāzes simulācija |
| `src/modules/lessons.ts` | Tēmu reģistrs un nodarbību skats |
| `src/modules/tutor.ts` | Bezsaistes fizikas skolotājs |
| `src/modules/paywall.ts` | FizikaLV Pro maksas siena (`#/abonements`), satura ierobežojumi un plānu skats |
| `src/modules/account.ts` | Neobligāta Supabase autentifikācija, `profili.premium` pārbaude un sinhronizācija |
| `src/modules/app.ts` | Maršrutētājs (`#/`), sākuma panelis, tēmas, sasniegumi un profils |

## Kā papildināt saturu

- **Jautājums:** `src/data/questions.ts` → masīvs `bank` vai `formulaQs` (pareizā atbilde vienmēr pirmā).
- **Formula:** `src/modules/calc.ts` → masīvs `formulas`.
- **Simulācija:** `src/modules/sims.ts` → masīvs `sims` un `simEQ` (vai izmanto `registerSim()`).
- **Nodarbība:** izveido jaunu moduli `src/lessons/` pēc `lesson2.ts` parauga un pievieno to `topics` masīvam failā `src/modules/lessons.ts`.
