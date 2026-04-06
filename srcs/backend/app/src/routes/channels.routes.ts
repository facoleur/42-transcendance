import { type FastifyInstance } from "fastify";
import { channelHandler } from "../handlers/channel.handler";
import { channelSchema } from "../schemas/channel.schema";

export async function channelRoutes(app: FastifyInstance) {
  app.get("/api/channels", {
    preHandler: app.requireAuth,
    schema: channelSchema.getChannels,
    handler: channelHandler.getChannels,
  });

  app.post("/api/channels", {
    preHandler: app.requireAuth,
    schema: channelSchema.createChannel,
    handler: channelHandler.createChannel,
  });

  app.get("/api/channels/dm/:userId", {
    preHandler: app.requireAuth,
    schema: channelSchema.getDmChannel,
    handler: channelHandler.getDmChannel,
  });

  app.get("/api/channels/:channelId", {
    preHandler: [app.requireAuth, channelHandler.validate],
    schema: channelSchema.getChannel,
    handler: channelHandler.getChannel,
  });

  app.patch("/api/channels/:channelId", {
    preHandler: [app.requireAuth, channelHandler.validate],
    schema: channelSchema.updateChannel,
    handler: channelHandler.updateChannel,
  });

  app.delete("/api/channels/:channelId", {
    preHandler: [app.requireAuth, channelHandler.validate],
    schema: channelSchema.deleteChannel,
    handler: channelHandler.deleteChannel,
  });

  app.get("/api/channels/:channelId/messages", {
    preHandler: [app.requireAuth, channelHandler.validate],
    schema: channelSchema.getChannelMessages,
    handler: channelHandler.getChannelMessages,
  });

  app.post("/api/channels/:channelId/messages", {
    preHandler: [app.requireAuth, channelHandler.validate],
    schema: channelSchema.createChannelMessage,
    handler: channelHandler.createChannelMessage,
  });

  app.get("/api/channels/:channelId/users", {
    preHandler: [app.requireAuth, channelHandler.validate],
    schema: channelSchema.getChannelUsers,
    handler: channelHandler.getChannelUsers,
  });
}
