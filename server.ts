import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import {createApiApp, type CreateAppOptions} from './server/app.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface CreateServerAppOptions {
  isProduction?: boolean;
  distDir?: string;
  apiOptions?: CreateAppOptions;
  attachDevMiddleware?: (app: express.Express) => Promise<void>;
}

export async function createServerApp(
  options: CreateServerAppOptions = {}
): Promise<express.Express> {
  const isProduction = options.isProduction ?? process.env.NODE_ENV === 'production';
  const app = createApiApp({
    ...options.apiOptions,
    isProduction: options.apiOptions?.isProduction ?? isProduction,
  });

  if (!isProduction) {
    if (options.attachDevMiddleware) {
      await options.attachDevMiddleware(app);
    } else {
      const {createServer: createViteServer} = await import('vite');
      const vite = await createViteServer({
        server: {middlewareMode: true},
        appType: 'spa',
      });
      app.use(vite.middlewares);
    }
  } else {
    const distDir = options.distDir ?? path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(express.static(distDir, {maxAge: '1h'}));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  return app;
}

export async function startServer(options: CreateServerAppOptions = {}) {
  const app = await createServerApp(options);
  const port = Number(process.env.PORT) || 3000;
  return app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

const isDirectExecution =
  !process.env.VITEST &&
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
