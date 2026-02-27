import Redis from "ioredis";

export const redis = new Redis({ host: "redis" });

redis.on("connect", () => console.log("redis connected"));
redis.on("ready", () => console.log("redis ready"));
redis.on("reconnecting", () => console.log("redis reconnecting"));
redis.on("error", (err) => console.log("redis error:", err.message));
