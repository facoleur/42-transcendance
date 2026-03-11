import { type FastifyRequest } from "fastify";
import { serverService } from "../services/server.service";
import type { ChannelType } from "../generated/prisma/enums";
import { HttpError } from "../errors";
import { banService } from "../services/ban.service";
import { serverRoleRepo } from "../repositories/serverRole.repo";
import { userService } from "../services/user.service";
import { channelService } from "../services/channel.service";
import { redis } from "../redis";


export const serverHandler = {

    async validate(
        req: FastifyRequest<{
            Params: { serverId: string }
        }>
    ) {
        const { serverId } = req.params;
        const userId = req.user!.id;
        if (!serverId)
            throw new HttpError(400, "Bad request");
        const server = await serverService.getServer({
            serverId,
        });
        if (!server)
            throw new HttpError(404, "Not found");
        const ban = await banService.findBan({
            serverId,
            userId,
        });
        if (ban)
            throw new HttpError(403, "Forbidden");
        req.serverEntity = server;
    },

    async validateServerRole(
        req: FastifyRequest<{
            Params: { serverId: string }
        }>
    ) {
        const { serverId } = req.params;
        const userId = req.user!.id;
        const role = await serverRoleRepo.getRoleById({ serverId, userId });
        // if (!role)
        //     throw new HttpError(403, "Forbidden");
        req.serverRole = role;
    },

    async getServers(
        req: FastifyRequest
    ) {    
        return serverService.getServers();
    },

    async getServersMe(
        req: FastifyRequest
    ) {    
        return serverService.getServersMe({
            userId: req.user!.id
        });
    },

    async createServer(
        req: FastifyRequest<{ Body: { name: string }}>
    ) {

        const server =  await serverService.createServer({
            userId: req.user!.id, 
            name: req.body.name
        });

        if (server) {
            redis.publish(
                "server:created", 
                JSON.stringify({...server,  userId: req.user!.id }));
        }
        return server;
    },

    async getServer(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        const role = req.serverRole;
        if (!role)
            throw new HttpError(403, "Forbidden");
        return req.serverEntity;        
    },

    async updateServer(
        req: FastifyRequest<{
            Params: { serverId: string }; 
            Body: { name: string }
        }>, 
    ) {
        const role = req.serverRole;
        if (!role || role.role !== 'owner')
            throw new HttpError(403, "Forbidden")

        return serverService.updateServer({
            userId: req.user!.id,
            serverId: req.serverEntity!.id,
            name: req.body.name,
        });
        
    },

    async deleteServer(
        req: FastifyRequest<{
            Params: { serverId: string },
        }>
    ) {
        const role = req.serverRole;
        if (!role || role.role !== 'owner')
            throw new HttpError(403, "Forbidden")
        return serverService.deleteServer({
            userId: req.user!.id,
            serverId: req.params.serverId,
        });
        
    },

    async getServerUsers(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        
        if(!req.serverRole)
            throw new HttpError(403, "Forbidden");
        return serverService.getServerUsers({
            serverId: req.params.serverId,
            userId: req.user!.id
        });

    },

    async joinServer(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        const server = await serverService.joinServer({
            userId: req.user!.id,
            serverId: req.params.serverId
        });       
        
        redis.publish(
            "server:joined", 
            JSON.stringify({...server, userId: req.user!.id})
        );
        
        return server;
    },

    async leaveServer(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        const role = req.serverRole;
        if(!role)
            throw new HttpError(403, "Forbidden");
        return serverService.leaveServer({
            userId: req.user!.id,
            serverId: req.params.serverId
        });          
    },

    async kickServer(
        req: FastifyRequest<{ 
            Params: { 
                serverId: string; 
                targetUserId: string 
            }, 
        }>
    ) {
        const target = await userService.getUser({ userId: req.params.targetUserId });
        if (!target)
            throw new HttpError(404, "Not found");
        if (!req.serverRole || req.serverRole.role !== 'owner')
            throw new HttpError(403, "Forbidden");
        if (req.user!.id === req.params.targetUserId)
            throw new HttpError(400, "Bad request");
        return serverService.kickServer({
            userId: req.user!.id,
            serverId: req.params.serverId,
            targetUserId: req.params.targetUserId
        });     
    },

    async banServer(
        req: FastifyRequest<{
            Params: { serverId: string }, 
            Body: { targetUserId: string }
        }>
    ) {
        const target = await userService.getUser({ userId: req.body.targetUserId });
        if (!target)
            throw new HttpError(404, "Not found");
        if (!req.serverRole || req.serverRole.role !== 'owner')
            throw new HttpError(403, "Forbidden");
        if (req.user!.id === req.body.targetUserId)
            throw new HttpError(400, "Bad request");
        return serverService.banServer({
            userId: req.user!.id,
            serverId: req.params.serverId,
            targetUserId: req.body.targetUserId,
        });     
    },

    async getServerChannels(
        req: FastifyRequest<{
            Params: { serverId: string }
        }>
    ) {
        if (!req.serverRole)
            throw new HttpError(403, "Forbidden");
        return serverService.getServerChannels({
            userId: req.user!.id,
            serverId: req.params.serverId
        });
    },


    async createServerChannel(
        req: FastifyRequest<{
            Params: { serverId: string },
            Body: { name: string; type: ChannelType }
        }>
    ) {
        if (!req.serverRole || req.serverRole!.role !== 'owner')
            throw new HttpError(403, "Forbidden");

        return channelService.createChannel({
            userId: req.user!.id,
            serverId: req.params.serverId,
            name: req.body.name,
            type: req.body.type
        });
    }
}









