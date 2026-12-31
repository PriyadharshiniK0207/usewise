import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getDatabaseStatus } from './config/db';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { globalRateLimiter } from './middleware/rateLimit';
import authRoutes from './routes/auth.routes';
import itemRoutes from './routes/item.routes';
import userRoutes from './routes/user.routes';
import webRoutes from './routes/web.routes';

export function createApp() {
  const app = express();

  // Trust Render / reverse proxy headers so rate limiting reads real client IP
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          formAction: ["'self'"]
        }
      }
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        // Mobile apps & server-to-server requests do not send an Origin header
        if (!origin) return callback(null, true);
        if (env.allowedOrigins.includes(origin)) return callback(null, true);
        return callback(null, false);
      },
      credentials: false,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );

  app.use(globalRateLimiter);

  app.get('/health', (_req, res) => {
    const dbStatus = getDatabaseStatus();
    const isHealthy = dbStatus === 'connected';
    res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      data: {
        status: isHealthy ? 'ok' : 'degraded',
        app: env.APP_NAME,
        database: dbStatus,
        uptimeSeconds: Math.floor(process.uptime())
      }
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/items', itemRoutes);
  app.use('/', webRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
