import app from "./app";
import connectDB from "./config/db";
import { config } from "./config/config";

const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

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

startServer();