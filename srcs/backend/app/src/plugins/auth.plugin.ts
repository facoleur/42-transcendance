import fp from 'fastify-plugin'
import {type FastifyRequest, type FastifyInstance } from "fastify";
import { authService } from '../services/auth.service';
import { HttpError } from '../errors';

export const authPlugin = fp(async (server: FastifyInstance) => {

    server.addHook("onRequest", async (req, reply) => {
        let accessToken = authService.getToken("access", req);
        const refreshToken = authService.getToken("refresh", req);
        if (!accessToken && !refreshToken) {
            req.user = null;
            return ;
        }
        if (!accessToken && refreshToken) {
            const res = await authService.exchangeCode("refresh", refreshToken);

            if (!res) {
                req.user = null;
                return;
            }

            const {
                access_token, refresh_token, expires_in, refresh_expires_in
            } = res.data;

            accessToken = access_token;

            const cookieOpts = {
                httpOnly: true,
                sameSite: "lax" as const,
                secure: process.env.NODE_ENV === "production",
                path: "/",
            };

            reply
                .setCookie("access_token", access_token, {
                    ...cookieOpts,
                    maxAge: expires_in,
                })
                .setCookie("refresh_token", refresh_token, {
                    ...cookieOpts,
                    maxAge: refresh_expires_in,
                });
            // console.log("refreshed:  ");
        }

        if (!accessToken) {
            req.user = null;
            return ;
        }
      
        const user = await authService.isValidToken(accessToken);
        if (!user) {
            reply.clearCookie("access_token");
            reply.clearCookie("refresh_token");
            req.user = null;
            return;
        }
        req.user = user;       

    });

    server.decorate("requireAuth", async (req: FastifyRequest) => {
        if (!req.user) {
            throw new HttpError(401, "Unauthorized");    
        }
    })
})