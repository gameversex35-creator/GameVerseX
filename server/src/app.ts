import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import apiRouter from './routes/index.js';
import { createDiscoveryRouter } from './routes/discoveryProxy.js';
import { createNewsHubRouter } from './routes/newsHubProxy.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requireDatabaseReady } from './middleware/requireDb.js';
import { LOCAL_UPLOADS_ROOT } from './services/imageStorage.service.js';
import { initializeWebsiteAuthVerifier } from './services/auth.service.js';

export function createApp() {
  const app = express();

  // Trust Render's reverse proxy in production so req.ip reflects the real client IP for rate limiting
  if (env.isProduction) {
    app.set('trust proxy', 1);
  }

  // Register real website JWT verifier in centralized auth middleware
  initializeWebsiteAuthVerifier();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));

  // Development-only static serving for locally uploaded guide images
  app.use('/uploads', express.static(LOCAL_UPLOADS_ROOT));

  // Stateless RAWG API proxy mounted before requireDatabaseReady so it does not depend on MongoDB
  app.use('/api/v1/discovery', createDiscoveryRouter());

  // Stateless News Hub proxy (fixed RSS allowlist + curated Steam News API) mounted before requireDatabaseReady
  app.use('/api/v1/news', createNewsHubRouter());

  app.use('/api', requireDatabaseReady, apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
