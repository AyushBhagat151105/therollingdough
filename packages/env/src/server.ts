import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    CORS_ORIGIN: z.url(),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    RESEND_API_KEY: z.string().min(1),
    RESEND_FROM_EMAIL: z.string().email().default("onboarding@resend.dev"),
    OWNER_EMAIL: z.string().email().default("onboarding@resend.dev"),
    FROM_EMAIL: z.string().email().default("onboarding@resend.dev"),
    OWNER_NAME: z.string().default("The Rolling Dough"),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
