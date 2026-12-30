import mongoose from 'mongoose';
import { getDatabaseStatus } from '../config/database.js';
import { WEBSITE_DB_NAME } from '../config/env.js';
import '../models/index.js';

export function getHealthSnapshot() {
  const db = getDatabaseStatus();
  const registeredModels = Object.entries(mongoose.models).map(
    ([modelName, model]) => ({
      modelName,
      collection: model.collection.name,
      sameConnection: model.db === mongoose.connection,
    })
  );

  return {
    status: db.isConnected ? 'ok' : 'degraded',
    service: 'gameversex-website-api',
    database: {
      name: db.database || WEBSITE_DB_NAME,
      expectedName: WEBSITE_DB_NAME,
      state: db.state,
      isConnected: db.isConnected,
      host: db.host,
    },
    collections: registeredModels,
    timestamp: new Date().toISOString(),
  };
}
