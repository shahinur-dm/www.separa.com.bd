import mongoose from "mongoose";
import { assertProductionRuntimeSecrets, getEnv } from "./env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  memoryServer?: { getUri: () => string; stop: () => Promise<boolean | void> } | null;
}

const globalForMongoose = globalThis as unknown as {
  _mongooseCache?: MongooseCache;
};

const cached: MongooseCache = globalForMongoose._mongooseCache ?? {
  conn: null,
  promise: null,
  memoryServer: null,
};

globalForMongoose._mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    assertProductionRuntimeSecrets();
    const env = getEnv();
    mongoose.set("strictQuery", true);

    cached.promise = (async () => {
      let uri = env.mongodbUri;

      if (env.useInMemoryDb) {
        const { MongoMemoryServer } = await import("mongodb-memory-server");
        if (!cached.memoryServer) {
          cached.memoryServer = await MongoMemoryServer.create({
            instance: { dbName: "shukran_separa" },
          });
        }
        uri = cached.memoryServer!.getUri();
      }

      return mongoose.connect(uri, {
        maxPoolSize: 15,
        minPoolSize: 2,
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 45000,
      });
    })();
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

export async function disconnectDB(): Promise<void> {
  if (cached.conn) {
    await mongoose.disconnect();
    cached.conn = null;
    cached.promise = null;
  }
  if (cached.memoryServer) {
    await cached.memoryServer.stop();
    cached.memoryServer = null;
  }
}
