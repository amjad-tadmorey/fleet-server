import app from "./app";
import connectDB from "./config/db";
import { config } from "./config/config";

import cron from "node-cron";
import { Order } from "./models/order.model"; // adjust path

import http from "http";
import { Server } from "socket.io";

import { emitOrderEvent } from "./utils/orderEmitter";


const server = http.createServer(app);

// Initialize Socket.IO
export const io = new Server(server, {
  cors: {
    origin: "*", // Replace with your React Native app domain in production
    methods: ["GET", "POST"]
  }
});

// Socket.IO connection
io.on("connection", (socket) => {
  console.log("A client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});


const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    cron.schedule("* * * * *", async () => {
      try {
        const now = new Date();
        const ordersToClose = await Order.find({ status: "new", expiresAt: { $lte: now } });

        if (ordersToClose.length > 0) {
          // Update the orders
          const result = await Order.updateMany(
            { status: "new", expiresAt: { $lte: now } },
            { $set: { status: "closed" } }
          );

          console.log(`Auto-closed ${result.modifiedCount} expired orders.`);

          // Emit socket event for each order
          ordersToClose.forEach((order) => emitOrderEvent("updated", { ...order.toObject(), status: "closed" }));
        }
      } catch (err) {
        console.error("Cron job error:", err);
      }
    });

    // Start Express server
    server.listen(config.port, () => {
      console.log(
        `🚀 Server running in ${config.env} mode on http://localhost:${config.port}`
      );
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};


startServer();