
import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { authService } from "../services/auth.service"
import { userService } from "../services/user.service";
import { UsersGetInput } from "../types/user";


export async function userRoutes(app: FastifyInstance) {


    app.get<{
        Params: { 
            id: string;
        }
    }>("/api/users/:id/addFriend", async (req, reply) => {
        console.log(`[GET] /api/users/${req.params.id}/addFriend`);

        if (!req.user)
            return reply.code(401).send({ message: "Unauthorized" });

        const res = await userService.addFriend({ 
            userId: req.user.id, 
            friendId: req.params.id
        });

        if ('data' in res && res.ok) {
            console.log(`[GET] /api/users/${req.params.id}/addFriend: Success`)
            return reply.code(200).send(res.data);
        }
        console.log(`[GET] /api/users/${req.params.id}/addFriend: Failure`)
        return reply.code(500).send(res.error);

    });


    app.get<{
        Querystring: UsersGetInput
    }>("/api/users", async (req, reply) => {

        if (!req.user)
            return reply.code(401).send({ message: "Unauthorized" });
        
        const res = await userService.get(req.query);

        if (res.ok) {
            console.log("[GET] /api/users: Success");
            return reply.code(200).send(res.data);
        }
        console.log("[GET] /api/users: Failure");
        return reply.code(500).send(res.error);

    });


}