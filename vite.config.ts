import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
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
        // sitemap.xml no kursu failiem un simulācijām, lai Google atrod visas lapas
        name: 'sitemap',
        apply: 'build',
        closeBundle(): void {
          const lasit = (f: string) => fs.readFileSync(path.resolve(__dirname, f), 'utf8');
          const celi = ['/', '/kurss', '/simulacijas', '/eksameni', '/noteikumi', '/privatums', '/sikdatnes'];
          for (const f of fs.readdirSync(path.resolve(__dirname, 'src/kursi')).sort()) {
            const id = f.replace(/\.md$/, '');
            const skaits = (lasit(`src/kursi/${f}`).match(/\n### /g) || []).length;
            celi.push(`/kurss/${id}`, ...Array.from({ length: skaits }, (_, j) => `/kurss/${id}/${j}`));
          }
          const simId = [...lasit('src/modules/sims.ts').matchAll(/^ {4}id: '([\w-]+)'/gm)].map((m) => m[1]);
          for (const f of fs.readdirSync(path.resolve(__dirname, 'src/simulacijas'))) {
            const m = lasit(`src/simulacijas/${f}`).match(/^ {2}id: '([\w-]+)'/m);
            if (m) simId.push(m[1]);
          }
          celi.push(...simId.map((id) => `/simulacijas/${id}`));
          const xml = celi.map((c) => `  <url><loc>https://physixlv.com${c}</loc></url>`).join('\n');
          fs.writeFileSync(
            path.resolve(__dirname, 'dist/sitemap.xml'),
            `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xml}\n</urlset>\n`,
          );
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
