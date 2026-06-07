import "dotenv/config";
import * as z from "zod";

const envSchema = z.object({
    DATABASE_URL: z.url(),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal"]).default("info"),
    JWT_SECRET: z.string().min(32),
    JWT_EXPIRES_IN: z.string().default("1h"),
  });


  export const env = envSchema.parse(process.env);