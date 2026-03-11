import * as cookie from 'cookie';
import type { JWTVerifyResult } from "jose";
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { Socket } from 'socket.io';


const keycloakIssuer = 'http://localhost/realms/concord';
const keycloakJWKS = createRemoteJWKSet(
    new URL('http://keycloak:8080/realms/concord/protocol/openid-connect/certs')
)

export const authService = {

    getToken (handshake: Socket['handshake']) {
        let token: string;

        const raw_cookie = handshake.headers.cookie;
        if (raw_cookie) {
            const cookies = cookie.parseCookie(raw_cookie)
            token = cookies.access_token;
        } else {
            const auth = handshake.auth;
            if (auth)
                token = auth.token;
        }
        return token;
    },

    async isValidToken(token: string) {

        if (!token)
            return null;
        try {
            const { payload }: JWTVerifyResult = await jwtVerify(token, keycloakJWKS, {
                issuer: keycloakIssuer,
            });
            if (!payload.sub || typeof payload.preferred_username !== "string") {
                console.error("[ LOG: Invalid JWT payload! ]");
                return null;
            }
            return { 
                id: payload.sub, 
                name: payload.preferred_username,
            };
        } catch (err) {
            console.error("[ ERROR: JWT verification failed! ]: ", err);
            return null;
        }
    },
}