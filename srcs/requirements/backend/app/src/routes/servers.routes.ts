import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { serverService } from "../services/server.service";
import { ServersGetInput } from "../types/server";


export async function serverRoutes(app: FastifyInstance) {

     app.get<{
            Querystring: ServersGetInput
        }>("/api/servers", async (req, reply) => {
    
            if (!req.user)
                return reply.code(401).send({ message: "Unauthorized" });
    
            const res = await serverService.get(req.query);
    
            if (res.ok) {
                console.log("[GET] /api/servers: Success");
                return reply.code(200).send(res.data);
            }
            console.log("[GET] /api/servers: Failure");
            return reply.code(500).send(res.error);
        })


    app.post<{ 
        Body: { name: string };         
    }>("/api/servers", async (req, reply) => {

        if (!req.user)
            return reply.code(401).send({ message: "Unauthorized" });
    
        if (!req.body || !("name" in req.body))
            return reply.code(500).send({ message: "Error" });

        const res  = await serverService.create({
            userId: req.user.id, 
            name: req.body.name
        });

        if (res.ok) {
            console.log("[POST] /api/servers: Success");
            return reply.code(200).send(res.data);
        }
        console.log("[POST] /api/servers: Failure");
        return reply.code(500).send(res.error)
        
    });

    
    app.get<{ 
        Params: { 
            serverId: string, 
        }
    }>("/api/servers/:serverId/join", async (req, reply) => {

        console.log("id:", req.params.serverId);
        if (!req.user)
            return reply.code(401).send({error: "Unauthorized"});

        const { serverId } = req.params;
        if (!serverId)
            return reply.code(500).send({error: "Error"});

        const res = await serverService.join({
            userId: req.user.id,
            serverId: serverId
        });

        if ('data' in res && res.ok) {
            console.log(`[GET] /api/servers/${serverId}/join: Success`);
            return reply.code(200).send(res.data);
        }
        console.log(`[GET] /api/servers/${serverId}/join: Failure`);

        
    });   


}