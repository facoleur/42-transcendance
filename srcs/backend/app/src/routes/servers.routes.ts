import { type FastifyInstance } from "fastify";
import { serverHandler } from "../handlers/server.handler";
import { serverSchema } from "../schemas/server.schema";

export async function serverRoutes(app: FastifyInstance) {

    /// get all servers
    app.get("/api/servers", { 
        preHandler: app.requireAuth,
        schema: serverSchema.getServers,
        handler: serverHandler.getServers
    });

    /// get a server
    app.get("/api/servers/:serverId", { 
        preHandler: app.requireAuth,
        schema: serverSchema.getServer,
        handler: serverHandler.getServer
    });

    /// create server
    app.post("/api/servers", { 
        preHandler: app.requireAuth,
        schema: serverSchema.createServer,
        handler: serverHandler.createServer
    });

    /// update server info    
    app.patch('/api/servers/:serverId', {
        preHandler: app.requireAuth,
        schema: serverSchema.updateServer, 
        handler: serverHandler.updateServer
    });

    app.delete('/api/servers/:serverId', {
        preHandler: app.requireAuth,
        schema: serverSchema.deleteServer,
        handler: serverHandler.deleteServer
    });

    /// get server users
    app.get("/api/servers/:serverId/users", {
        preHandler: app.requireAuth,
        schema: serverSchema.getServerUsers,
        handler: serverHandler.getServerUsers
    });

    /// join server
    app.post("/api/servers/:serverId/users", {
        preHandler: app.requireAuth,
        schema: serverSchema.joinServer,
        handler: serverHandler.joinServer
    });

    // leave server
    app.delete("/api/servers/:serverId/users/me", {
        preHandler: app.requireAuth,
        schema: serverSchema.leaveServer,
        handler: serverHandler.leaveServer,    
    });

    // kick from server (if authorized to)
    app.delete("/api/servers/:serverId/users/:targetUserId", {
        preHandler: app.requireAuth,
        schema: serverSchema.kickServer,
        handler: serverHandler.kickServer
    });

    /// ban user
    app.post("/api/servers/:serverId/bans", {
        preHandler: app.requireAuth,
        schema: serverSchema.banServer,
        handler: serverHandler.banServer,
    });


    /// get server channels
    app.get("/api/servers/:serverId/channels", {
        preHandler: app.requireAuth,
        schema: serverSchema.getServerChannels,
        handler: serverHandler.getServerChannels
    });

    /// create server channel
    app.post("/api/servers/:serverId/channels", {
        preHandler: app.requireAuth,
        schema: serverSchema.createServerChannel,
        handler: serverHandler.createServerChannel
    });   

}