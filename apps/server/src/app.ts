import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { AppError, errorHandler, notFoundHandler } from './middleware/error.middleware';
import { apiRateLimiter } from './middleware/rate-limit.middleware';
import routes from './routes';

export function createApp(allowedOrigins: string[] = env.allowedOriginsList) {
  const normalizedOrigins = allowedOrigins.map((origin) => origin.trim().replace(/\/+$/, ''));
  const app = express();

  // Render sits behind a reverse proxy; trust first hop for accurate rate limiting
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        // Non-CORS requests (e.g. Render /health checks, curl, server-to-server) omit Origin.
        if (!origin) {
          callback(null, true);
          return;
        }
        if (normalizedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new AppError('CORS origin not allowed', 403, 'CORS_NOT_ALLOWED'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
      credentials: false,
    })
  );

  app.use(express.json({ limit: '16kb' }));
  app.use('/api', apiRateLimiter);
  app.use('/', routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
