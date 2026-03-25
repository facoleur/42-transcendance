import type { FastifyCorsOptions } from "@fastify/cors";
import { env } from "./env";

const allowedOrigins = new Set(env.ALLOWED_ORIGINS);

export const isOriginAllowed = (origin?: string): boolean => {
  if (!origin) return true;
  return allowedOrigins.has(origin);
};

export const fastifyCorsOptions: FastifyCorsOptions = {
  origin: (origin, cb) => {
    if (isOriginAllowed(origin)) {
      return cb(null, true);
    }
    return cb(new Error(`CORS blocked for origin: ${origin}`), false);
  },
  methods: ["GET", "OPTIONS"],
};

export const socketCorsOptions = {
  origin: Array.from(allowedOrigins),
  credentials: true,
};
