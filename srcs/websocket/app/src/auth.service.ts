import * as cookie from 'cookie';
import type { JWTVerifyResult } from "jose";
import { createRemoteJWKSet, jwtVerify } from 'jose'


const keycloakIssuer = 'http://localhost/realms/concord';
const keycloakJWKS = createRemoteJWKSet(
    new URL('http://keycloak:8080/realms/concord/protocol/openid-connect/certs')
)

export const authService = {

    getToken (raw_cookie: string) {
        if (!raw_cookie)
            return null;
        const cookies = cookie.parseCookie(raw_cookie);
        return cookies.access_token;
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