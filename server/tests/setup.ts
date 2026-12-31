import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

// Set deterministic test environment variables BEFORE importing env.ts or app.ts
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/usewise-test-placeholder';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-key-that-is-well-over-32-chars-long';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-that-is-well-over-32-chars-long';
process.env.PUBLIC_BASE_URL = 'http://localhost:5000';
process.env.ALLOWED_ORIGINS = 'http://localhost:5000,http://localhost:8081';
process.env.SUPPORT_EMAIL = 'support@usewise.test';
process.env.APP_NAME = 'UseWise';

let mongoServer: MongoMemoryServer | null = null;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  process.env.MONGODB_URI = uri;
  await mongoose.connect(uri);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});
