import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { getStore } from './db/index.js';
import { isGeminiConfigured } from './services/geminiService.js';
import { isGoogleMapsConfigured } from './services/mapsService.js';
import authRoutes from './routes/auth.js';
import aiRoutes from './routes/ai.js';
import tripsRoutes from './routes/trips.js';
import placesRoutes from './routes/places.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  const allowedOrigins = env.clientOrigin.split(',').map((o) => o.trim());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          !origin ||
          allowedOrigins.includes(origin) ||
          origin.startsWith('http://localhost:') ||
          origin.startsWith('http://127.0.0.1:')
        ) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'TripMate AI',
      dbMode: getStore().mode,
      aiMode: isGeminiConfigured() ? 'gemini' : 'demo',
      mapsMode: isGoogleMapsConfigured() ? 'google' : 'osm',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/trips', tripsRoutes);
  app.use('/api/places', placesRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
