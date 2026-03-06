import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { redis } from "../redis";
import { messageService } from "../services/message.service";
import { MessagesGetInput } from "../types/message";


export async function messageRoutes(app: FastifyInstance) {

    app.post<{
        Body: { 
            channelId: string,
            text: string
        }
    }>("/api/messages/create", async (req, reply) => {

        if (!req.user)
            return reply.code(401).send({ message: "Unauthorized" });

        const res = await messageService.create({
            text: req.body.text,
            userId: req.user.id,
            channelId: req.body.channelId,
        });

        if ('data' in res && res.ok) {
            console.log("[POST] /api/messages/create: Success");
            redis.publish("/api/messages/create", JSON.stringify(res.data));  //
            return reply.code(200).send(res.data);    
        }
        console.log("[POST] /api/messages/create: Failure");
        return reply.code(500).send(res.error);  
    });

    app.get<{
        Querystring: MessagesGetInput
        }>("/api/messages/get", async (req, reply) => {

        if (!req.user)
            return reply.code(401).send({ message: "Unauthorized" });

        const res = await messageService.get(req.query);

        if (res.ok) {
            console.log("[GET] /api/messages/get: Success");
            return reply.code(200).send(res.data);
        }
        console.log("[GET] /api/messages/get: Failure");
        return reply.code(500).send(res.error);

    })
    

}