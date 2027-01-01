import { createApp } from './app.js';
import {
  connectWebsiteDatabase,
  disconnectWebsiteDatabase,
} from './config/database.js';
import { env, WEBSITE_DB_NAME } from './config/env.js';

async function startServer() {
  if (!env.websiteMongoUri.trim()) {
    console.error(
      '[GameVerseX Website API] Startup aborted: WEBSITE_MONGODB_URI is not set.'
    );
    process.exit(1);
  }

  try {
    await connectWebsiteDatabase();
  } catch (error) {
    console.error(
      `[GameVerseX Website API] Startup aborted: failed to connect to MongoDB Atlas database "${WEBSITE_DB_NAME}":`,
      error instanceof Error ? error.message : String(error)
    );
    process.exit(1);
  }

  const app = createApp();
  const host = '0.0.0.0';
  const server = app.listen(env.port, host, () => {
    console.log(
      `[GameVerseX Website API] Listening on http://${host}:${env.port} (database: "${WEBSITE_DB_NAME}", health: /api/health)`
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`[GameVerseX Website API] Received ${signal}, shutting down...`);
    server.close(async () => {
      await disconnectWebsiteDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void startServer();
