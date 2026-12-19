import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { createApiRouter } from './server/routes.ts';
import { readDb } from './server/store.ts';

const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function bootstrap() {
  // Ensure initial catalog & settings are ready on first launch.
  readDb();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '6mb' }));

  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir, { fallthrough: false }));

  app.use('/api', createApiRouter());

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
    console.error('[server error]', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'حدث خطأ غير متوقع في الخادم.' });
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KENAN STORE server listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
