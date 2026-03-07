import { type FastifyInstance } from "fastify";
import { channelHandler } from "../handlers/channel.handler";
import { channelSchema } from "../schemas/channel.schema";

export async function channelRoutes(app: FastifyInstance) {

    // get channels
    app.get("/api/channels", { 
        preHandler: app.requireAuth,
        schema: channelSchema.getChannels,
        handler: channelHandler.getChannels
    });

    // create a channel
    app.post("/api/channels", { 
        preHandler: app.requireAuth,
        schema: channelSchema.createChannel,
        handler: channelHandler.createChannel
    });
    
    // get a channel
    app.get("/api/channels/:channelId", { 
        preHandler: app.requireAuth,
        schema: channelSchema.getChannel,
        handler: channelHandler.getChannel 
    });

    // update a channel
    app.patch('/api/channels/:channelId', {
        preHandler: app.requireAuth,
        schema: channelSchema.updateChannel,
        handler: channelHandler.updateChannel
    });

    // delete a channel
    app.delete("/api/channels/:channelId", {
        preHandler: app.requireAuth,
        schema: channelSchema.deleteChannel,
        handler: channelHandler.deleteChannel
    });

    /// get channel messages
    app.get("/api/channels/:channelId/messages", {
        preHandler: app.requireAuth,
        schema: channelSchema.getChannelMessages,
        handler: channelHandler.getChannelMessages
    });

    /// create channel message
    app.post("/api/channels/:channelId/messages", {
        preHandler: app.requireAuth,
        schema: channelSchema.createChannelMessage,
        handler: channelHandler.createChannelMessage
    });

    /// get channel users
    app.get("/api/channels/:channelId/users", {
        preHandler: app.requireAuth,
        schema: channelSchema.getChannelUsers,
        handler: channelHandler.getChannelUsers
    });

    


}