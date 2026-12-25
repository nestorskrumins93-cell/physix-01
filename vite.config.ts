import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import { KURSI } from './src/data/kursi-saraksts';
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
        // katrai lapai savs HTML (nosaukums, apraksts, canonical), 404.html un sitemap.xml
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
          const lapa = (cels: string, nos: string, apraksts?: string) => {
            let h = veidne
              .replace(/<title>.*?<\/title>/, () => `<title>${esc(nos)} – Physix</title>`)
              .replace(/(property="og:title" content=")[^"]*/, (_, a) => `${a}${esc(nos)} – Physix`)
              .replace(/((?:property="og:url" content|rel="canonical" href)=")[^"]*/g, (_, a) => `${a}https://physixlv.com${cels}`);
            if (apraksts) h = h.replace(/((?:name="|property="og:)description" content=")[^"]*/g, (_, a) => a + esc(apraksts));
            rakstit(`${cels}/index.html`, h);
          };

          // [ceļš, nosaukums, apraksts]
          const publiskas: [string, string, string?][] = [
            ['/kurss', 'Nodarbības', 'Visa fizikas programma 8.–12. klasei: teorija, simulācijas un pašpārbaude.'],
            ['/simulacijas', 'Simulācijas', 'Interaktīvas fizikas simulācijas: maini parametrus un redzi rezultātu uzreiz.'],
            ['/formulas', 'Formulas', 'Fizikas eksāmena formulu lapa: lielumu skaidrojumi, kalkulators katrai formulai un saites uz nodarbībām.'],
            ['/piezimes', 'Piezīmes', 'Raksti savas fizikas piezīmes, pievieno formulas un nodarbības un saglabā PDF.'],
            ['/eksameni', 'Eksāmeni', 'Klases eksāmeni un temata pārbaudes darbi fizikā 8.–12. klasei.'],
            ['/trenins', 'Treniņš', 'Fizikas aprēķinu uzdevumi ar risinājumiem soli pa solim, sākot ar taviem vājākajiem eksāmenu tematiem.'],
            ['/abonements', 'Physix Pro', 'Risinājumi soli pa solim, līdzīgi uzdevumi un treniņš vājākajos fizikas tematos.'],
            ['/noteikumi', 'Lietošanas noteikumi'],
            ['/privatums', 'Privātuma politika'],
            ['/sikdatnes', 'Sīkdatņu un vietējās krātuves politika'],
          ];
          for (const [id, klase, nos] of KURSI) {
            const nr = id.split('.')[0];
            publiskas.push([`/kurss/${id}`, `${id} ${nos}`, `${klase}: ${nos} Nodarbības ar teoriju, simulācijām un pašpārbaudi.`]);
            lasit(`src/kursi/${id}.md`).split(/\n### /).slice(1).forEach((n, j) => {
              const merkis = n.match(/\*\*Mērķis\.\*\*\s*(.+)/)?.[1].replace(/[*$\\]/g, '');
              publiskas.push([`/kurss/${id}/${j}`, n.split('\n')[0].trim(), merkis]);
            });
            if (id === '11.2') lapa('/kurss/11.2/boss', 'Boss: trāpi mērķī');
            lapa(`/kurss/${nr}`, `Nodarbības: ${klase}`);
            lapa(`/eksameni/${nr}`, `Eksāmeni: ${klase}`);
            lapa(`/eksameni/${nr}/visi`, `${klase}: eksāmens`);
            lapa(`/eksameni/${nr}/${id}`, `${id} ${nos}: pārbaudes darbs`);
          }
          const simFaili = ['src/modules/sims.ts', ...fs.readdirSync('src/simulacijas').map((f) => `src/simulacijas/${f}`)];
          for (const f of simFaili)
            for (const [, id, nos, apr] of lasit(f).matchAll(/^ {2,4}id: '([\w-]+)',\n.*icon.*\n\s+title: '(.+)',\n\s+desc:\s+'(.+)',/gm))
              publiskas.push([`/simulacijas/${id}`, `Simulācija: ${nos}`, apr]);

          const simSk = publiskas.filter(([c]) => c.startsWith('/simulacijas/')).length;
          if (simSk !== SIM_SKAITS) throw new Error(`Izlabo SIM_SKAITS: simulāciju ir ${simSk}, nevis ${SIM_SKAITS}.`);
          publiskas.forEach((l) => lapa(...l));
          for (const [c, nos] of [['konts', 'Konts'], ['profils', 'Mans profils'], ['sasniegumi', 'Sasniegumi'], ['admin', 'Administrators'],
            ['temas', 'Nodarbības'], ['skolotajs', 'Nodarbības'], ['uzdevumi', 'Eksāmeni'], ['simulacijas/mainstrava', 'Simulācija']])
            lapa(`/${c}`, nos);
          rakstit('404.html', veidne.replace(/<title>.*?<\/title>/, '<title>Lapa nav atrasta – Physix</title>'));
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
