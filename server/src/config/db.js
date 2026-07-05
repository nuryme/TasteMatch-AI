import mongoose from 'mongoose'

// Serverless-safe cached connection: warm invocations reuse the promise, never reconnect.
let cached = globalThis.mongoose
if (!cached) cached = globalThis.mongoose = { conn: null, promise: null }

export async function connectDB() {
  if (!process.env.MONGODB_URI) return null // boots without a DB in early scaffold
  if (cached.conn) return cached.conn
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false })
  }
  try {
    cached.conn = await cached.promise
  } catch (err) {
    cached.promise = null
    throw err
  }
  return cached.conn
}
