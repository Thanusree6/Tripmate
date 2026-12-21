import { env } from '../config/env.js';
import { mysqlStore } from './mysqlStore.js';
import { localStore } from './localStore.js';

let activeStore = env.dbMode === 'local' ? localStore : mysqlStore;

export async function initStore() {
  if (env.dbMode === 'local') {
    await localStore.ping();
    activeStore = localStore;
    console.log('Database initialized in LOCAL JSON mode (server/data/local-db.json).');
    return activeStore;
  }

  try {
    await mysqlStore.ping();
    activeStore = mysqlStore;
    console.log(`Connected to MySQL database "${env.db.database}" at ${env.db.host}:${env.db.port}.`);
    return activeStore;
  } catch (err) {
    console.error(`MySQL connection failed (${err.message}).`);
    console.error(
      'Tip: Ensure MySQL is running and run "npm run db:init", or set DB_MODE=local in server/.env for demo mode.'
    );
    throw err;
  }
}

export function getStore() {
  return activeStore;
}
