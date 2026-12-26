import react from '@vitejs/plugin-react';
import fs from 'fs';
import katex from 'katex';
import { marked } from 'marked';
import path from 'path';
import {defineConfig} from 'vite';
import { KLASES, KURSI } from './src/data/kursi-saraksts';
import { SIM_SKAITS } from './src/data/simulacijas-saraksts';

export default defineConfig(() => {
  return {
    build: { assetsInlineLimit: 0 }, // fontus ielādē tikai tad, kad vajag, nevis iekļauj CSS
    plugins: [
      react(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        // katrai lapai savs HTML (nosaukums, apraksts, canonical, teksts pārlūkiem un meklētājiem bez JavaScript), 404.html un sitemap.xml
        name: 'lapas',
        apply: 'build',
        closeBundle(): void {
          const lasit = (f: string) => fs.readFileSync(path.resolve(__dirname, f), 'utf8');
          const rakstit = (f: string, s: string) => {
            const cels = path.join(__dirname, 'dist', f);
            fs.mkdirSync(path.dirname(cels), { recursive: true });
            fs.writeFileSync(cels, s);
          };
          const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
          const veidne = lasit('dist/index.html');
          // lapas daļas ielādē reizē ar index.js, nevis pēc tā; ja saraksts noveco, lapa strādā, tikai lēnāk
          const daliNos = fs.readdirSync(path.resolve(__dirname, 'dist/assets'));
          const prieksa = (cels: string) => {
            const [, sadala, a, b = ''] = cels.split('/');
            const vajag: Record<string, string> = {
              kurss: `kursi|sims|zimet|mini|${a}${/^\d/.test(b) ? '|katex|marked.esm' : ''}`,
              eksameni: `eksameni|trenins|kursi|sims|zimet|mini|${b}${b && '|marked.esm'}`,
              trenins: 'trenins|kursi|sims|zimet|mini',
              formulas: 'formulas|sims|zimet|mini|emv-skala|katex',
              simulacijas: 'sims|zimet',
            };
            const vardi = vajag[sadala]?.split('|') ?? [];
            return daliNos
              .filter((f) => /\.(js|css)$/.test(f) && vardi.includes(f.replace(/-.{8}\.\w+$/, '')))
              .map((f) => `<link rel="${f.endsWith('.css') ? 'preload" as="style' : 'modulepreload'}" crossorigin href="/assets/${f}">\n`)
              .join('');
          };
          const noindex = veidne.replace('</title>', () => '</title>\n    <meta name="robots" content="noindex" />');
          const lapa = (cels: string, nos: string, apraksts = 'Interaktīva fizikas mācību platforma latviešu valodā.', saturs = '', h = veidne) =>
            rakstit(
              cels === '/404' ? '404.html' : `${cels}/index.html`,
              h
                .replace(/<title>.*?<\/title>/, () => `<title>${esc(nos)} – Physix</title>`)
                .replace(/(property="og:title" content=")[^"]*/, (_, a) => `${a}${esc(nos)} – Physix`)
                .replace(/((?:property="og:url" content|rel="canonical" href)=")[^"]*/g, (_, a) => `${a}https://physixlv.com${cels}`)
                .replace(/((?:name="|property="og:)description" content=")[^"]*/g, (_, a) => a + esc(apraksts))
                .replace(/<h1>[\s\S]*?<\/p>/, () => `<h1>${esc(nos)}</h1><p>${esc(apraksts)}</p>${saturs}`)
                .replace('</head>', () => `${prieksa(cels)}</head>`),
            );
          const saites = (s: string[][]) => `<ul>${s.map(([c, nos]) => `<li><a href="${c}">${esc(nos)}</a></li>`).join('')}</ul>`;
          const teksts = (md: string) =>
            marked.parse(
              md.replace(/\$\$([^$]+)\$\$/g, (_, f) => `<div>${katex.renderToString(f, { displayMode: true, output: 'mathml', throwOnError: false, strict: false })}</div>`),
            ) as string;

          const tematuSaites = (temati: typeof KURSI) => saites(temati.map(([id, , nos]) => [`/kurss/${id}`, `${id} ${nos}`]));
          const klases = KLASES.map((klase) => {
            const temati = KURSI.filter((k) => k[1] === klase);
            return { klase, temati, nr: temati[0][0].split('.')[0] };
          });
          const simulacijas: string[][] = [];
          for (const f of ['src/modules/sims.ts', ...fs.readdirSync('src/simulacijas').map((f) => `src/simulacijas/${f}`)])
            for (const [, id, nos, apr] of lasit(f).matchAll(/^ {2,4}id: '([\w-]+)',\n.*icon.*\n\s+title: '(.+)',\n\s+desc:\s+'(.+)',/gm))
              simulacijas.push([`/simulacijas/${id}`, `Simulācija: ${nos}`, apr]);
          if (simulacijas.length !== SIM_SKAITS) throw new Error(`Izlabo SIM_SKAITS: simulāciju ir ${simulacijas.length}, nevis ${SIM_SKAITS}.`);

          // [ceļš, nosaukums, apraksts, teksts zem apraksta]
          const publiskas: string[][] = [
            ['/kurss', 'Nodarbības', 'Visa fizikas programma 8.–12. klasei: teorija, simulācijas un pašpārbaude.', saites(klases.map(({ klase, nr }) => [`/kurss/${nr}`, klase])) + tematuSaites(KURSI)],
            ['/simulacijas', 'Simulācijas', 'Interaktīvas fizikas simulācijas: maini parametrus un redzi rezultātu uzreiz.', saites(simulacijas)],
            ['/formulas', 'Formulas', 'Fizikas eksāmena formulu lapa: lielumu skaidrojumi, kalkulators katrai formulai un saites uz nodarbībām.'],
            ['/piezimes', 'Piezīmes', 'Raksti savas fizikas piezīmes, pievieno formulas un nodarbības un saglabā PDF.'],
            ['/eksameni', 'Eksāmeni', 'Klases eksāmeni un temata pārbaudes darbi fizikā 8.–12. klasei.', saites(klases.map(({ klase, nr }) => [`/eksameni/${nr}`, klase]))],
            ['/trenins', 'Treniņš', 'Fizikas aprēķinu uzdevumi ar risinājumiem soli pa solim, sākot ar taviem vājākajiem eksāmenu tematiem.'],
            ['/abonements', 'Physix Pro', 'Risinājumi soli pa solim, līdzīgi uzdevumi un treniņš vājākajos fizikas tematos.'],
            ['/noteikumi', 'Lietošanas noteikumi', 'Physix lietošanas noteikumi.'],
            ['/privatums', 'Privātuma politika', 'Physix privātuma politika.'],
            ['/sikdatnes', 'Sīkdatņu un vietējās krātuves politika', 'Physix sīkdatņu un vietējās krātuves politika.'],
            ['/kurss/11.2/boss', 'Boss: trāpi mērķī', 'Fizikas spēle par slīpu sviedienu: trāpi bosam uz Zemes, Mēness un Marsa.', saites([['/kurss/11.2', '11.2 Vienmērīgi paātrināta kustība']])],
            ...simulacijas.map((s) => [...s, saites([['/simulacijas', 'Visas simulācijas']])]),
          ];
          for (const { klase, temati, nr } of klases) {
            const darbi = temati.map(([id, , nos]) => [`/eksameni/${nr}/${id}`, `${id} ${nos}: pārbaudes darbs`]);
            publiskas.push(
              [`/kurss/${nr}`, `Nodarbības: ${klase}`, `Fizika, ${klase.toLowerCase()}: temati ar teoriju, simulācijām un pašpārbaudi.`, tematuSaites(temati)],
              [`/eksameni/${nr}`, `Eksāmeni: ${klase}`, `Fizika, ${klase.toLowerCase()}: klases eksāmens un temata pārbaudes darbi.`, saites([[`/eksameni/${nr}/visi`, `${klase}: eksāmens`], ...darbi])],
              [`/eksameni/${nr}/visi`, `${klase}: eksāmens`, `Fizika, ${klase.toLowerCase()}: 20 jautājumi no visiem tematiem ar atzīmi 10 ballu skalā.`, saites([[`/eksameni/${nr}`, `Eksāmeni: ${klase}`]])],
            );
          }
          for (const [id, klase, nos] of KURSI) {
            const nr = id.split('.')[0];
            const temats = [`/kurss/${id}`, `${id} ${nos}`];
            const darbs = [`/eksameni/${nr}/${id}`, `${id} ${nos}: pārbaudes darbs`];
            const par = `Fizika, ${klase.toLowerCase()}, „${nos}”`;
            const nodarbibas = lasit(`src/kursi/${id}.md`).split(/\n### /).slice(1).map((n, j) => {
              const [virsraksts, ...rindas] = n.replace(/\n## Nodarbī.*\s*$/, '').split('\n');
              const md = rindas.join('\n');
              return { saite: [`/kurss/${id}/${j}`, virsraksts.trim()], md, merkis: md.match(/\*\*Mērķis\.\*\*\s*(.+)/)?.[1].replace(/[*$\\]/g, '') ?? virsraksts };
            });
            publiskas.push(
              [temats[0], temats[1], `${par}: ${nodarbibas.length} nodarbības ar teoriju, simulācijām un pašpārbaudi.`, saites([...nodarbibas.map((n) => n.saite), darbs, ['/kurss', 'Visas nodarbības']])],
              [darbs[0], darbs[1], `${par}: temata pārbaudes darbs ar atzīmi 10 ballu skalā.`, saites([temats, [`/eksameni/${nr}`, `Eksāmeni: ${klase}`]])],
              ...nodarbibas.map(({ saite, md, merkis }, j) => [
                saite[0],
                `${saite[1].replace(/^\d+\.\s*(nodarbība\.\s*)?/i, '')} · ${temats[1]}`, // „Kopsavilkums” ir gandrīz katrā tematā
                `${par}. ${merkis}`,
                teksts(md) + saites([nodarbibas[j - 1]?.saite, nodarbibas[j + 1]?.saite, temats].filter(Boolean)),
              ]),
            );
          }
          for (const [c, nos, apraksts, saturs] of publiskas) lapa(c, nos, apraksts, saturs);
          for (const [c, nos] of [['konts', 'Konts'], ['profils', 'Mans profils'], ['sasniegumi', 'Sasniegumi'], ['admin', 'Administrators'],
            ['temas', 'Nodarbības'], ['skolotajs', 'Nodarbības'], ['uzdevumi', 'Eksāmeni'], ['simulacijas/mainstrava', 'Simulācija']])
            lapa(`/${c}`, nos, undefined, '', noindex);
          lapa('/404', 'Lapa nav atrasta', 'Šāda lapa neeksistē vai ir pārvietota.', '', noindex);
          const xml = ['/', ...publiskas.map((l) => l[0])].map((c) => `  <url><loc>https://physixlv.com${c}</loc></url>`).join('\n');
          rakstit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xml}\n</urlset>\n`);
        },
      },
    ],
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
