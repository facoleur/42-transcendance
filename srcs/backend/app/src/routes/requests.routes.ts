
import { type FastifyInstance } from "fastify";
import { requestSchema } from "../schemas/request.schema";
import { requestHandler } from "../handlers/request.handler";

export async function requestRoutes(app: FastifyInstance) {

    app.get("/api/requests", {
        preHandler: app.requireAuth,
        schema: requestSchema.getRequests,
        handler: requestHandler.getRequests
    });

    app.get("/api/requests/:requestId", {
        preHandler: app.requireAuth,
        schema: requestSchema.getRequest,
        handler: requestHandler.getRequest
    });

    app.post("/api/requests", {
        preHandler: app.requireAuth,
        schema: requestSchema.createRequest,
        handler: requestHandler.createRequest
    });


    app.patch("/api/requests/:requestId", {
        preHandler: app.requireAuth,
        schema: requestSchema.updateRequest,
        handler: requestHandler.updateRequest
    });  
    
    app.delete("/api/requests/:requestId", {
        preHandler: app.requireAuth,
        schema: requestSchema.deleteRequest,
        handler: requestHandler.deleteRequest
    }); 
}