import { FastifyInstance } from "fastify";
import { channelService } from "../services/channel.service";
import { redis } from "../redis";
import { ChannelsGetInput } from "../types/channel";

export async function channelRoutes(app: FastifyInstance) {

    app.post<{ 
        Body: { 
            name: string ,
            friendId: string,
            serverId: string
        };
    }>("/api/channels/create", async (req, reply) => {

        if (!req.user)
            return reply.code(401).send({message: "Unauthorized"});

        const res = await channelService.create({
            name: req.body.name,
            userId: req.user.id,
            friendId: req.body.friendId,
            serverId: req.body.serverId,
        });
        if ('data' in res && res.ok) {
            console.log("[POST] /api/channels/create: Success");
            redis.publish("/api/channels/create", JSON.stringify(res.data))
            return reply.code(200).send(res.data);
        }
        console.log("[POST] /api/channels/create: Failure");
        return reply.code(500).send(res.error); 
    });

    app.get<{
        Querystring: ChannelsGetInput
    }>("/api/channels/get", async (req, reply) => {

        if (!req.user)
            return reply.code(401).send({ message: "Unauthorized" });

        const res = await channelService.get(req.query);

        if (res.ok) {
            console.log("[GET] /api/channels/get: Success");
            return reply.code(200).send(res.data);
        }

        console.log("[GET] /api/channels/get: Failure");
        return reply.code(500).send(res.error); 

    })

   
}