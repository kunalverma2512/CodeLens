import mongoose from "mongoose";
import logger from "../utils/logger.js";

let listenersAttached = false;

const connectDB = async () => {
  if (!listenersAttached) {
    listenersAttached = true;
    mongoose.connection.on("error", (err) => {
      logger.error({ err }, "MongoDB connection error");
    });
    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected");
    });
  }

  const conn = await mongoose.connect(process.env.MONGO_URI, {
    dbName: "CodeLens",
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
  });

  logger.info({ host: conn.connection.host }, "MongoDB connected");
  return conn;
};

export default connectDB;
