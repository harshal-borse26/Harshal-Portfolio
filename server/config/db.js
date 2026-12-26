import mongoose from "mongoose";

export async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  const cache = (globalThis._mongooseCache ??= { promise: null });
  if (cache.promise) return cache.promise;

  cache.promise = mongoose.connect(process.env.MONGODB_URI, {
    dbName: "portfolio",
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000,
  });

  try {
    return await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
}
