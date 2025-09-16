import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import xssClean from "xss-clean";
import hpp from "hpp";
import compression from "compression";
import AppError from "./utils/AppError";
import errorHandler from "./middleware/errorHandler";
import authRoutes from './routes/auth.routes'
import orderRoutes from './routes/order.routes'
import applicationRoutes from './routes/application.routes'
import tokenRoutes from './routes/tokens.routes'
import notificationsRoutes from './routes/notifications.routes'


// Create express app
const app: Application = express();

/* ----------------------------- SECURITY MIDDLEWARE ----------------------------- */

// 🛡 Security headers
app.use(helmet());

// 🌍 CORS (allow only specific origins if needed)
app.use(
    cors({
        origin: process.env.CLIENT_URL || "*", // change "*" to your frontend domain in production
        credentials: true,
    })
);

// 🧹 Prevent NoSQL injection attacks
app.use(mongoSanitize());

// 🧼 Prevent XSS attacks (cross-site scripting)
app.use(xssClean());

// 🚦 Prevent HTTP parameter pollution
app.use(hpp());

// 📉 Rate limiting (prevent brute-force & DDoS)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per window
    message: "Too many requests from this IP, please try again later.",
});
// app.use("/api", limiter);

// 📦 Enable compression (faster responses)
app.use(compression());

/* ----------------------------- GENERAL MIDDLEWARE ----------------------------- */

// 📦 Body parser
app.use(express.json({ limit: "10kb" })); // limit body size

// 📝 Logging (only in development)
if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"));
}

/* ----------------------------- ROUTES ----------------------------- */



// Health check route
app.get("/health", (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        status: "ok",
        message: "POS System API is healthy 🚀",
    });
});


// Example root route
app.get("/", (req: Request, res: Response) => {
    res.send("Welcome to the Fleet System API");
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/applications", applicationRoutes);
app.use("/api/v1/tokens", tokenRoutes);
app.use("/api/v1/notifications", notificationsRoutes);

/* ----------------------------- ERROR HANDLING ----------------------------- */


// ❌ Example route to trigger error
app.get("/error", (req, res, next) => {
    next(new AppError("This is a test error!", 400));
});

// Handle 404
app.all("*", (req: Request, res: Response, next: NextFunction) => {
    next(new AppError(`Route not found: ${req.originalUrl}`, 404));
});

// Global error handler
app.use(errorHandler);

export default app;
