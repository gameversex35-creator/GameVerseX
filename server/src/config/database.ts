import mongoose from 'mongoose';
import { env, WEBSITE_DB_NAME } from './env.js';

let connectionPromise: Promise<typeof mongoose> | null = null;
let listenersRegistered = false;

function registerConnectionDiagnostics(): void {
  if (listenersRegistered) {
    return;
  }
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log(
      `[MongoDB] Connected to database "${mongoose.connection.name || WEBSITE_DB_NAME}" (host: ${mongoose.connection.host || 'unknown'}).`
    );
  });

  mongoose.connection.on('reconnected', () => {
    console.log(
      `[MongoDB] Reconnected to database "${mongoose.connection.name || WEBSITE_DB_NAME}".`
    );
  });

  mongoose.connection.on('disconnected', () => {
    console.warn(
      `[MongoDB] Disconnected from database "${mongoose.connection.name || WEBSITE_DB_NAME}".`
    );
  });

  mongoose.connection.on('error', (err) => {
    console.error(
      '[MongoDB] Connection error:',
      err instanceof Error ? err.message : String(err)
    );
  });
}

function validateMongoUri(rawUri: string): string {
  const uri = rawUri.trim();
  if (!uri) {
    throw new Error(
      'Missing WEBSITE_MONGODB_URI environment variable. Configure it in .env using .env.example.'
    );
  }

  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error(
      'Invalid WEBSITE_MONGODB_URI format. Expected a mongodb:// or mongodb+srv:// connection string.'
    );
  }

  try {
    const parsed = new URL(uri);
    if (!parsed.hostname) {
      throw new Error('Missing cluster host.');
    }
  } catch {
    throw new Error(
      'Malformed WEBSITE_MONGODB_URI. Check URI encoding of special characters without exposing credentials.'
    );
  }

  return uri;
}

function formatConnectionFailureHint(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (
    msg.includes('ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR') ||
    msg.includes('ServerSelectionError') ||
    msg.includes('Could not connect to any servers')
  ) {
    return `${msg} — Hint: Verify your current public IP address is whitelisted in MongoDB Atlas Network Access and that outbound TLS on port 27017 is permitted.`;
  }
  return msg;
}

/**
 * Connects the single centralized Mongoose instance to the GameVerseX website
 * MongoDB Atlas database (`gameversex_website`).
 * Never connects to the desktop application database.
 */
export async function connectWebsiteDatabase(): Promise<typeof mongoose> {
  registerConnectionDiagnostics();

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = validateMongoUri(env.websiteMongoUri);

  connectionPromise = (async () => {
    const maxAttempts = 3;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        return await mongoose.connect(uri, {
          dbName: WEBSITE_DB_NAME,
          serverSelectionTimeoutMS: 15000,
        });
      } catch (err) {
        lastError = err;
        console.error(
          `[MongoDB] Connection attempt ${attempt}/${maxAttempts} failed:`,
          formatConnectionFailureHint(err)
        );
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }
    }

    connectionPromise = null;
    throw lastError;
  })();

  return connectionPromise;
}

export async function disconnectWebsiteDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  connectionPromise = null;
}

export function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  const stateLabels: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return {
    database: mongoose.connection.name || WEBSITE_DB_NAME,
    expectedDatabase: WEBSITE_DB_NAME,
    readyState,
    state: stateLabels[readyState] ?? 'unknown',
    isConnected: readyState === 1,
    host: mongoose.connection.host || null,
  };
}
