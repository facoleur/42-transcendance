import { type FastifyInstance } from "fastify";
import { serverHandler } from "../handlers/server.handler";
import { serverSchema } from "../schemas/server.schema";

export async function serverRoutes(app: FastifyInstance) {

    app.get("/api/servers", { 
        preHandler: app.requireAuth,
        schema: serverSchema.getServers,
        handler: serverHandler.getServers
    });

    app.get("/api/servers/me", { 
        preHandler: app.requireAuth,
        schema: serverSchema.getServersMe,
        handler: serverHandler.getServersMe
    });

    app.post("/api/servers", { 
        preHandler: app.requireAuth,
        schema: serverSchema.createServer,
        handler: serverHandler.createServer
    });

    app.get("/api/servers/:serverId/me", {
        preHandler: [app.requireAuth, serverHandler.validate],
        handler: serverHandler.getServerMe
    });

    app.patch("/api/servers/:serverId/users/:targetUserId", {
        preHandler: [app.requireAuth, serverHandler.validate],
        handler: serverHandler.updateServerUser
    });

    app.get("/api/servers/:serverId", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.getServer,
        handler: serverHandler.getServer
    });

    app.patch('/api/servers/:serverId', {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.updateServer,
        handler: serverHandler.updateServer
    });

    app.put('/api/servers/:serverId/logo', {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.uploadLogo,
        handler: serverHandler.uploadLogo
    });

    app.delete('/api/servers/:serverId', {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.deleteServer,
        handler: serverHandler.deleteServer
    });

    app.get("/api/servers/:serverId/users", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.getServerUsers,
        handler: serverHandler.getServerUsers
    });

    app.post("/api/servers/:serverId/users", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.joinServer,
        handler: serverHandler.joinServer
    });

    app.delete("/api/servers/:serverId/users/me", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.leaveServer,
        handler: serverHandler.leaveServer,    
    });

    app.delete("/api/servers/:serverId/users/:targetUserId", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.kickServer,
        handler: serverHandler.kickServer
    });

    app.get("/api/servers/:serverId/bans", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.getServerBans,
        handler: serverHandler.getServerBans,
    });

    app.post("/api/servers/:serverId/bans", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.banServer,
        handler: serverHandler.banServer,
    });

    app.delete("/api/servers/:serverId/bans/:targetUserId", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.unbanServer,
        handler: serverHandler.unbanServer,
    });  

    app.get("/api/servers/:serverId/channels", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.getUserServerChannels,
        handler: serverHandler.getUserServerChannels
    });

    app.post("/api/servers/:serverId/channels", {
        preHandler: [app.requireAuth, serverHandler.validate],
        schema: serverSchema.createServerChannel,
        handler: serverHandler.createServerChannel
    });   

}