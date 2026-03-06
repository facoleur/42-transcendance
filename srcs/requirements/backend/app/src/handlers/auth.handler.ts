import type { FastifyRequest } from "fastify";
import { authService } from "../services/auth.service";


export const authHandler = {

    async authMe(
        req: FastifyRequest
    ) {
        if (req.user)
            return req.user;
    },



}