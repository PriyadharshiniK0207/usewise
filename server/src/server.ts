import fs from 'fs';
import path from 'path';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { env } from './config/env';

type LocalMongoHandle = {
  getUri: () => string;
  stop: () => Promise<boolean>;
};

async function resolveMongoUri(): Promise<{ uri: string; localServer: LocalMongoHandle | null }> {
  if (env.MONGODB_URI !== 'local') {
    return { uri: env.MONGODB_URI, localServer: null };
  }

  if (env.NODE_ENV === 'production') {
    throw new Error('MONGODB_URI="local" cannot be used in production.');
  }

  const dbPath = path.resolve(process.cwd(), '.local-mongo-data');
  fs.mkdirSync(dbPath, { recursive: true });

  console.log('Starting local MongoDB database (no Atlas account needed for development)...');
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const localServer = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: 'wiredTiger',
      dbName: 'usewise'
    }
  });

  return { uri: localServer.getUri('usewise'), localServer };
}

async function bootstrap() {
  const { uri, localServer } = await resolveMongoUri();
  await connectDatabase(uri);
  console.log(
    localServer
      ? 'Connected to persistent local MongoDB (.local-mongo-data).'
      : 'Connected to MongoDB.'
  );

  const app = createApp();
  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`${env.APP_NAME} API running on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      if (localServer) {
        await localServer.stop();
      }
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
