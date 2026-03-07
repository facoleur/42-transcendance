
import { type FastifyInstance } from "fastify";
import { authHandler } from "../handlers/auth.handler";
import { authSchema } from "../schemas/auth.schema";

export async function authRoutes(app: FastifyInstance) {

    app.get("/api/auth/me", {
        schema: authSchema.authMe,
        handler: authHandler.authMe
    });

    app.get("/api/auth/login", {
        schema: authSchema.login,
        handler: authHandler.login
    });

    app.get("/api/auth/exchange", {
        schema: authSchema.authExchange,
        handler: authHandler.authExchange
    });

    app.get("/api/auth/logout", {
        schema: authSchema.logout,
        handler: authHandler.logout
    });

    app.post("/api/auth/token", {
        schema: authSchema.authToken,
        handler: authHandler.authToken
    });
}