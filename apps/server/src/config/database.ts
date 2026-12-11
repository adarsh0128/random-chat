import mongoose from 'mongoose';
import { logger } from '../utils/logger';

let isConnected = false;

export async function connectDatabase(uri: string): Promise<boolean> {
  if (!uri) {
    logger.warn('database.disabled', {
      reason: 'MONGODB_URI not configured; durable report storage is inactive',
    });
    isConnected = false;
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 5,
    });
    isConnected = true;
    logger.info('database.connected', { storage: 'reports_only' });
    return true;
  } catch (err) {
    isConnected = false;
    logger.error('database.connection_failed', { error: err });
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
    logger.info('database.disconnected');
  }
}

export function isDatabaseReady(): boolean {
  return isConnected && mongoose.connection.readyState === 1;
}
