import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { logger } from './core/logger.js';
import { errorHandler } from './middleware/error-handler.js';
import routes from './routes/index.js';

export function createApp(): express.Express {
  const app = express();

  // Security
  app.use(helmet());
  app.use(cors());

  // Request logging
  app.use(pinoHttp({ logger }));

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API routes
  app.use('/api/v1', routes);

  // Root
  app.get('/', (_req, res) => {
    res.json({ message: 'MongoDB Express Template API' });
  });

  // Global error handler (must be last)
  app.use(errorHandler);

  return app;
}
