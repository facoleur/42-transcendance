import { FastifyInstance } from "fastify";
import { userRepo } from "../repositories/user.repo";
import { app as serverApp } from "../server";
import { authService } from "../services/auth.service";

export async function authRoutes(app: FastifyInstance) {
  app.get("/api/auth/me", async (req, reply) => {
    console.log("[GET] /api/auth/me");

    if (!req.user) return { authenticated: false };

    return {
      authenticated: true,
      user: req.user,
    };
  });

  app.get("/api/auth/login", async (req, reply) => {
    console.log("[GET] /api/auth/login");

    if (req.user) return reply.redirect("/");

    const params = new URLSearchParams({
      client_id: "backend",
      redirect_uri: "http://localhost/api/auth/exchange",
      response_type: "code",
      scope: "openid",
    });

    const url = `http://localhost/realms/concord/protocol/openid-connect/auth?${params.toString()}`;
    return reply.redirect(url);
  });

  app.get("/api/auth/exchange", async (req, reply) => {
    console.log("[GET] /api/auth/exchange");

    const { code } = req.query as { code: string };
    const res = await authService.exchangeCode("code", code);
    if (!res.ok) return reply.code(401).send({ message: "Unauthorized" });

    if ("data" in res) {
      const validToken = await authService.isValidToken(res.data.access_token);
      if (validToken) {
        await userRepo.upsertUser({
          userId: validToken.id,
          username: validToken.username,
          email: validToken.email,
        });

        const cookieOpts = {
          httpOnly: true,
          sameSite: "lax" as const,
          secure: serverApp.server.config.NODE_ENV === "production",
          path: "/",
        };
        return reply
          .setCookie("access_token", res.data.access_token, {
            ...cookieOpts,
            maxAge: res.data.expires_in,
          })
          .setCookie("refresh_token", res.data.refresh_token, {
            ...cookieOpts,
            maxAge: res.data.refresh_expires_in,
          })
          .setCookie("id_token", res.data.id_token, {
            ...cookieOpts,
            maxAge: res.data.refresh_expires_in,
          })
          .redirect("/");
      }
    }
    return reply.code(500).send({ message: "Error" });
  });

  app.get("/api/auth/logout", async (req, reply) => {
    const idToken = req.cookies.id_token;

    reply
      .clearCookie("access_token", { path: "/" })
      .clearCookie("refresh_token", { path: "/" })
      .clearCookie("id_token", { path: "/" });

    const params = new URLSearchParams({
      redirect_uri: "http://localhost/api/auth/login",
      ...(idToken && { id_token_hint: idToken }),
    });

    return reply.redirect(
      `http://localhost/realms/concord/protocol/openid-connect/logout?${params}`
    );
  });

  app.get("/api/auth/refresh", async (req, reply) => {
    //
  });
}
