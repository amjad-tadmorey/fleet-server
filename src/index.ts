import app from "./app";
import connectDB from "./config/db";
import { config } from "./config/config";

import cron from "node-cron";
import { Order } from "./models/order.model"; // adjust path

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    cron.schedule("* * * * *", async () => {
      try {
        const now = new Date();
        const result = await Order.updateMany(
          { status: "new", expiresAt: { $lte: now } },
          { $set: { status: "closed" } }
        );

        if (result.modifiedCount > 0) {
          console.log(`Auto-closed ${result.modifiedCount} expired orders.`);
        }
      } catch (err) {
        console.error("Cron job error:", err);
      }
    });

    // Start Express server
    app.listen(config.port, () => {
      console.log(
        `🚀 Server running in ${config.env} mode on http://localhost:${config.port}`
      );
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

cron.schedule("* * * * *", async () => {
  try {
    const now = new Date();
    const result = await Order.updateMany(
      { status: "new", expiresAt: { $lte: now } },
      { $set: { status: "closed" } }
    );

    if (result.modifiedCount > 0) {
      console.log(`Auto-closed ${result.modifiedCount} expired orders.`);
    }
  } catch (err) {
    console.error("Cron job error:", err);
  }
});

startServer();