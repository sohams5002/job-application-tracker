import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import applicationRoutes from './routes/applicationRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientBuild = path.resolve(here, '../../client/dist');

export function createApp({ logger = true } = {}) {
  const app = express();

  app.use(cors());
  app.use(express.json());
  if (logger) app.use(morgan('dev'));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/applications', applicationRoutes);
  app.use('/api/stats', statsRoutes);

  // same origin in production, so the client needs no API URL
  if (fs.existsSync(clientBuild)) {
    app.use(express.static(clientBuild));
    app.get('*', (req, res, next) => (req.path.startsWith('/api') ? next() : res.sendFile(path.join(clientBuild, 'index.html'))));
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
