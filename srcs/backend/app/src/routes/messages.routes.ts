import { type FastifyInstance } from "fastify";
import { messageSchema } from "../schemas/message.schema";
import { messageHandler } from "../handlers/message.handler";


export async function messageRoutes(app: FastifyInstance) {

    app.get("/api/messages", {
        preHandler: app.requireAuth,
        schema: messageSchema.getMessages,
        handler: messageHandler.getMessages
    });

    app.post("/api/messages", {
        preHandler: app.requireAuth,
        schema: messageSchema.createMessage,
        handler: messageHandler.createMessage
    });

    app.get("/api/messages/:messageId", {
        preHandler: [app.requireAuth, messageHandler.validate],
        schema: messageSchema.getMessage,
        handler: messageHandler.getMessage
    });

    app.delete("/api/messages/:messageId", {
        preHandler: [app.requireAuth, messageHandler.validate],
        schema: messageSchema.deleteMessage,
        handler: messageHandler.deleteMessage
    });

}