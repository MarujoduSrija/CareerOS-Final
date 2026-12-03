import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {Express, Request, Response} from 'express';
import request from 'supertest';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {createServerApp} from '../../server';

describe('server.ts static production serving, SPA fallback & dev middleware', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir && fs.existsSync(dir)) {
        fs.rmSync(dir, {recursive: true, force: true});
      }
    }
    vi.restoreAllMocks();
  });

  function createTempDist(withBuildFiles = true): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'careeros-dist-'));
    tempDirs.push(dir);
    if (withBuildFiles) {
      fs.mkdirSync(path.join(dir, 'assets'), {recursive: true});
      fs.writeFileSync(
        path.join(dir, 'index.html'),
        '<!doctype html><html><body><div id="root">CareerOS Build</div></body></html>',
        'utf-8'
      );
      fs.writeFileSync(
        path.join(dir, 'assets', 'bundle-abc123.js'),
        'console.log("careeros-chunk");',
        'utf-8'
      );
    }
    return dir;
  }

  it('serves hashed assets with immutable caching, static index.html, and SPA fallback in production mode while preserving JSON /api 404s', async () => {
    const distDir = createTempDist(true);
    const app = await createServerApp({
      isProduction: true,
      distDir,
      apiOptions: {enableRequestLogging: false},
    });

    const assetRes = await request(app).get('/assets/bundle-abc123.js');
    expect(assetRes.status).toBe(200);
    expect(assetRes.headers['cache-control']).toContain('immutable');
    expect(assetRes.text).toContain('careeros-chunk');

    const spaRes = await request(app).get('/some-client-route');
    expect(spaRes.status).toBe(200);
    expect(spaRes.headers['cache-control']).toBe('no-cache');
    expect(spaRes.text).toContain('CareerOS Build');

    const apiMissing = await request(app).get('/api/missing-endpoint');
    expect(apiMissing.status).toBe(404);
    expect(apiMissing.headers['content-type']).toContain('application/json');
    expect(apiMissing.body.error).toContain('API endpoint not found');
  });

  it('returns 404 Build output not found when production dist/index.html is missing', async () => {
    const emptyDist = createTempDist(false);
    const app = await createServerApp({
      isProduction: true,
      distDir: emptyDist,
      apiOptions: {enableRequestLogging: false},
    });

    const res = await request(app).get('/');
    expect(res.status).toBe(404);
    expect(res.text).toBe('Build output not found.');
  });

  it('attaches development middleware in non-production mode while keeping /api routes active', async () => {
    const attachDevMiddleware = vi.fn(async (expressApp: Express) => {
      expressApp.use((_req: Request, res: Response) => {
        res.status(200).type('text/html').send('<html><body>Vite Dev Middleware</body></html>');
      });
    });

    const app = await createServerApp({
      isProduction: false,
      attachDevMiddleware,
      apiOptions: {enableRequestLogging: false},
    });

    expect(attachDevMiddleware).toHaveBeenCalledTimes(1);

    const devHtml = await request(app).get('/');
    expect(devHtml.status).toBe(200);
    expect(devHtml.text).toContain('Vite Dev Middleware');

    const apiErr = await request(app).post('/api/career-mentor').send({question: ''});
    expect(apiErr.status).toBe(400);
    expect(apiErr.headers['content-type']).toContain('application/json');
  });
});
