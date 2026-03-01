
import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { requestService } from "../services/request.service";
import { redis } from "../redis";
import { RequestsGetInput } from "../types/request";

export async function requestRoutes(app: FastifyInstance) {

    app.get<{
        Querystring: RequestsGetInput
     }>("/api/requests/get", async (req, reply) => {

        if (!req.user)
            return reply.code(401).send({message: "Unauthorized"});

        const res = await requestService.get(req.query);

        if (res.ok) {
            console.log("[GET] /api/requests/get: Success");
            return reply.code(200).send(res.data);
        }
        console.log("[GET] /api/requests/get: Failure");
        return reply.code(500).send(res.error);

    })


    app.post<{
        Body: { senderId: string, receiverId: string }
    }>("/api/requests/create", async (req, reply) => {

        const res = await requestService.create({ 
            senderId: req.body.senderId, 
            receiverId: req.body.receiverId 
        });

        const url = "/api/requests/create";

        if ('data' in res && res.ok) {
            console.log(`[POST] ${url}: Success`);
            redis.publish(url, JSON.stringify(res.data));
            return reply.code(200).send(res.data);
        }
       
        console.log(`[POST] ${url}: Success`);
        return reply.code(500).send(res.error);  
    });


    app.post<{
        Body: { senderId: string, receiverId: string } 
    }>("/api/requests/accept", async (req, reply) => {

        await requestService.accept({
            senderId: req.body.senderId,
            receiverId: req.body.receiverId
        });
    })


}