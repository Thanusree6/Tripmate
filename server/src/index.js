import { env } from './config/env.js';
import { getStore, initStore } from './db/index.js';
import { createApp } from './app.js';

async function start() {
  await initStore();
  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`TripMate AI API listening on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    console.log('Shutting down TripMate AI API...');
    server.close();
    await getStore().close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Server failed to start:', err.message);
  process.exit(1);
});
