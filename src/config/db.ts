import mongoose from "mongoose";
import { config } from "./config";

const MAX_RETRIES = 5;       // max retry attempts
const RETRY_DELAY = 5000;    // 5 seconds

const connectDB = async (retryCount = 0): Promise<void> => {
  try {
    const conn = await mongoose.connect(config.mongoUri);
    console.log(
      `✅ MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`
    );
  } catch (error) {
    console.error(`❌ MongoDB connection failed (attempt ${retryCount + 1}):`, error);

    if (retryCount < MAX_RETRIES) {
      console.log(`🔄 Retrying in ${RETRY_DELAY / 1000}s...`);
      setTimeout(() => connectDB(retryCount + 1), RETRY_DELAY);
    } else {
      console.error("⛔ Max retries reached. Exiting process.");
      process.exit(1);
    }
  }
};

// Graceful shutdown
const handleShutdown = async (signal: string) => {
  console.log(`\n⚡ Received ${signal}. Closing MongoDB connection...`);
  await mongoose.connection.close();
  console.log("✅ MongoDB connection closed.");
  process.exit(0);
};

process.on("SIGINT", () => handleShutdown("SIGINT"));
process.on("SIGTERM", () => handleShutdown("SIGTERM"));

export default connectDB;
