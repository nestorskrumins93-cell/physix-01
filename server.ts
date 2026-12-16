import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleGetMyPremium, handleGrantPremium, handleListUsers, handleRevokePremium } from './api/_lib/adminPremium.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/me/premium', async (req, res) => {
    const result = await handleGetMyPremium(req.headers);
    res.status(result.status).json(result.body);
  });

  app.get('/api/admin/users', async (req, res) => {
    const result = await handleListUsers(req.headers);
    res.status(result.status).json(result.body);
  });

  app.post('/api/admin/grant-premium', async (req, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const result = await handleGrantPremium(req.headers, body);
    res.status(result.status).json(result.body);
  });

  app.post('/api/admin/revoke-premium', async (req, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const result = await handleRevokePremium(req.headers, body);
    res.status(result.status).json(result.body);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not built');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Physix server running at http://0.0.0.0:${PORT}`);
  });
}

void startServer();
