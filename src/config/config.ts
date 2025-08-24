import dotenv from "dotenv";
import { z } from "zod";

// Load environment variables from .env file
dotenv.config({ path: ".env" });

// Define schema for required env variables
const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.string().default("5000"),
    MONGO_URI: z.string().nonempty(),
    JWT_SECRET: z.string(),
    JWT_EXPIRES_IN: z.string().default("7d"),
});

// Parse and validate
const env = envSchema.parse(process.env);

export const config = {
    env: env.NODE_ENV,
    port: Number(env.PORT),
    mongoUri: env.MONGO_URI,
    jwt: {
        secret: env.JWT_SECRET,
        expiresIn: env.JWT_EXPIRES_IN,
    },
};
