import type { FastifyReply, FastifyRequest } from "fastify";
import { authService } from "../services/auth.service";
import { userService } from "../services/user.service";
import { app as serverApp } from "../server";


export const authHandler = {

    async authMe(req: FastifyRequest, reply: FastifyReply) {
        if (req.user) {
            const dbUser = await userService.getUser({ userId: req.user.id });
            return reply.code(200).send({
                statusCode: 200,
                authenticated: true,
                user: dbUser ?? req.user
            });
        }
        return reply.code(200).send({ statusCode: 200, authenticated: false });
    },

    async logout(req: FastifyRequest, reply: FastifyReply) {
        const refreshToken = authService.getToken("refresh", req);

        if (refreshToken) {
            const params = new URLSearchParams({
                client_id: "backend",
                refresh_token: refreshToken,
            });
            if (process.env.CLIENT_SECRET)
                params.set("client_secret", process.env.CLIENT_SECRET);

            await fetch(`${process.env.KC_INTERNAL_URL}/realms/concord/protocol/openid-connect/logout`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: params.toString(),
            });
        }

        return reply
            .clearCookie("access_token", { path: "/" })
            .clearCookie("refresh_token", { path: "/" })
            .redirect("/api/auth/login");
    },

    async login(req: FastifyRequest, reply: FastifyReply) {

        if (req.user)
            return reply.redirect("/")

        const params = new URLSearchParams({
            client_id: "backend",
            redirect_uri: "http://localhost/api/auth/exchange",
            response_type: "code",
            scope: "openid",
        });

        const url = `http://localhost/realms/concord/protocol/openid-connect/auth?${params.toString()}`;
        return reply.redirect(url)
    },

    async authExchange(
        req: FastifyRequest<{
            Querystring: { code: string }
        }>, 
        reply: FastifyReply
    ) {
        const { code } = req.query;
        const res = await authService.exchangeCode("code", code);
        if (!res.ok) 
            return reply.code(401).send({ statusCode: 401, message: "Unauthorized" });

        if ('data' in res) {
            const validToken = await authService.isValidToken(res.data.access_token);
            if (validToken) {
                await userService.upsertUser({ 
                    id: validToken.id, 
                    username: validToken.username, 
                    email: validToken.email 
                });

                const cookieOpts = {
                    httpOnly: true,
                    sameSite: "lax" as const,
                    secure: process.env.NODE_ENV === "production",
                    path: "/",
                }
                console.log("res expires in: ", typeof res.data.expires_in)
                return reply
                    .setCookie("access_token", res.data.access_token, {
                        ...cookieOpts,
                        maxAge: res.data.expires_in,
                    })
                    .setCookie("refresh_token", res.data.refresh_token, {
                        ...cookieOpts,
                        maxAge: res.data.refresh_expires_in,
                    })
                    .redirect("/");
            }
        }
        return reply.code(500).send({ statusCode: 500, message: "Error" });
            
    },

    async authToken(
        req: FastifyRequest<{ Body: { username: string; password: string } }>, 
        reply: FastifyReply
    ) {
        const payload = new URLSearchParams({
            grant_type: 'password',
            client_id: 'backend',
            username: req.body.username,
            password: req.body.password
        });
        if (process.env.CLIENT_SECRET)
            payload.set("client_secret", process.env.CLIENT_SECRET);

        const token = await fetch(`${process.env.KC_INTERNAL_URL}/realms/concord/protocol/openid-connect/token`, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: payload
        });
        if (!token.ok) {
            return reply.code(token.status).send({
                statusCode: token.status,
                message: "Invalid credentials"
            });
        }
        return token.json();
        // return await token.json();
    }

}