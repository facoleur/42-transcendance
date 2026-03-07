
import { type FastifyRequest } from "fastify";
import type { JWTVerifyResult } from "jose";
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { app } from "../server";

const keycloakIssuer = `${process.env.KC_PUBLIC_URL}/realms/concord`;
const keycloakJWKS = createRemoteJWKSet(
    new URL(`${process.env.KC_INTERNAL_URL}/realms/concord/protocol/openid-connect/certs`)
)

export const authService = {

    async exchangeCode(grant_type: string, code: string) {
        let params;

        if (grant_type === "code") {
            params = new URLSearchParams({
                grant_type: "authorization_code",
                code: code,
                client_id: "backend",
                redirect_uri: `${process.env.KC_PUBLIC_URL}/api/auth/exchange`,
            });
        } else {
            params = new URLSearchParams({
                grant_type: "refresh_token",
                refresh_token: code,
                client_id: "backend",
                redirect_uri: `${process.env.KC_PUBLIC_URL}/api/auth/exchange`,
            });
        }

        if (process.env.CLIENT_SECRET) 
            params.set("client_secret", process.env.CLIENT_SECRET);
        const url = `${process.env.KC_INTERNAL_URL}/realms/concord/protocol/openid-connect/token`;

        try {
            const result = await fetch(url, {
                method: "POST",
                body: params.toString(),
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                }
            });            
            const data = await result.json();
            return { ok: true, data: data };
        } catch (err) {
            return { ok: false, message: "Error exchanging" }
        }        

    },

    async isValidToken(token: string) {
        if (!token)
            return null;
        try {
            const { payload }: JWTVerifyResult = await jwtVerify(token, keycloakJWKS, {
                issuer: keycloakIssuer,
            });
            if (!payload.sub || typeof payload.preferred_username !== "string")
                return null;
            return { 
                id: payload.sub, 
                username: payload.preferred_username,
                email: String(payload.email || ""),
            };
        } catch (err) {
            return null;
        }
    },

    async getServiceToken() {
        const params = new URLSearchParams({
            grant_type: "client_credentials",
            client_id: "backend",
        });
        if (process.env.CLIENT_SECRET) 
            params.set("client_secret", process.env.CLIENT_SECRET);

        try {
            const res = await fetch(`${process.env.KC_INTERNAL_URL}/realms/concord/protocol/openid-connect/token`, {
                method: "POST",
                body: params.toString(),
                headers: { "Content-Type": "application/x-www-form-urlencoded" }
            });
            const data = await res.json();
            return data.access_token;

        } catch (err) {
            return null;
        }    
    },

    getToken(
        tokenType: 'access' | 'refresh', 
        req: FastifyRequest
    ) {
        if (tokenType === "access") {
            return (
                req.cookies.access_token ?? req.headers.authorization?.replace('Bearer ', '')
            )
        }

        return req.cookies.refresh_token
    },

    async checkToken(req: FastifyRequest) {
        const token = this.getToken("access", req);

        console.log("token: ", token);
        if (token && await this.isValidToken(token))
            return true;
        return false


    },

    
}