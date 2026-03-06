
import { type FastifyRequest } from "fastify";
import type { JWTVerifyResult } from "jose";
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { app } from "../server";

const keycloakIssuer = 'http://localhost/realms/concord';
const keycloakJWKS = createRemoteJWKSet(
    new URL('http://keycloak:8080/realms/concord/protocol/openid-connect/certs')
)

export const authService = {

    async exchangeCode(grant_type: string, code: string) {
        let params;

        if (grant_type === "code") {
            params = new URLSearchParams({
                grant_type: "authorization_code",
                code: code,
                client_id: "backend",
                redirect_uri: "http://localhost/api/auth/exchange",
                client_secret: app.server.config.CLIENT_SECRET
            });
        } else {
            params = new URLSearchParams({
                grant_type: "refresh_token",
                refresh_token: code,
                client_id: "backend",
                redirect_uri: "http://localhost/api/auth/exchange",
                client_secret: app.server.config.CLIENT_SECRET
            });
        }
        const url = "http://keycloak:8080/realms/concord/protocol/openid-connect/token";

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
            console.error("[ ERROR: exchangeCode(): ", err);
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
            // console.log("payload: ", payload);
            if (!payload.sub || typeof payload.preferred_username !== "string") {
                console.error("[LOG] Invalid JWT payload!");
                return null;
            }
            return { 
                id: payload.sub, 
                username: payload.preferred_username,
                email: String(payload.email || ""),
            };
        } catch (err) {
            console.error("[ERROR] JWT verification failed!; ", err);
            return null;
        }
    },

    async getServiceToken() {
        const params = new URLSearchParams({
            grant_type: "client_credentials",
            client_id: "backend",
            client_secret: app.server.config.CLIENT_SECRET  
        });

        try {
            const res = await fetch("http://keycloak:8080/realms/concord/protocol/openid-connect/token", {
                method: "POST",
                body: params.toString(),
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                }
            });
            const data = await res.json();
            // console.log("service token: ", data);
            return data.access_token;

        } catch (err) {
            console.log("[ERROR] getting service token: ", err);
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