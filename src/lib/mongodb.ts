import dns from "node:dns";
import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.mongooseCache = cached;

async function connectWithDnsFallback(uri: string, dbName: string) {
  const options = {
    dbName,
    bufferCommands: false,
  };

  try {
    return await mongoose.connect(uri, options);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const isSrvDnsError =
      uri.startsWith("mongodb+srv://") &&
      (message.includes("querySrv ECONNREFUSED") ||
        message.includes("querySrv ETIMEOUT"));

    if (!isSrvDnsError) {
      throw error;
    }

    // Fallback to public DNS when local Windows/ISP resolver refuses SRV lookups
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    return mongoose.connect(uri, options);
  }
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = connectWithDnsFallback(
      uri,
      process.env.MONGODB_DB || "khulnamail"
    );
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
