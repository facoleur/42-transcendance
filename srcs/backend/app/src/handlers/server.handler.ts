import { type FastifyReply, type FastifyRequest } from "fastify";
import { serverService } from "../services/server.service";
import { uploadService } from "../services/upload.service";
import type { ChannelType } from "../generated/prisma/enums";
import { HttpError } from "../errors";
import { userService } from "../services/user.service";
import { channelService } from "../services/channel.service";
import { Prisma } from "../generated/prisma/client";
import { serverBanRepo } from "../repositories/serverBan.repo";
import { serverRoleRepo } from "../repositories/serverRole.repo";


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
        const ban = await serverBanRepo.getServerBan({
            serverId,
            userId,
        });
        if (ban)
            throw new HttpError(403, "Forbidden");
        req.serverEntity = server;
        req.serverRole = await serverRoleRepo.getServerRole({ serverId, userId });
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
        try {
            const server =  await serverService.createServer({
                userId: req.user!.id, 
                name: req.body.name
            });
            return server;
        } catch (err: any) {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
                throw new HttpError(409, "Server name already exists")
        }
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
        if (!role || role.role !== 'admin')
            throw new HttpError(403, "Forbidden")

        try {
            const server = serverService.updateServer({
                serverId: req.serverEntity!.id,
                name: req.body.name,
            });
            return server;
        } catch (err) {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
                throw new HttpError(409, "Server name already exists")
        }
    },

    async uploadLogo(req: FastifyRequest<{ Params: { serverId: string } }>, reply: FastifyReply) {
        if (!req.serverRole || req.serverRole.role !== 'admin')
            throw new HttpError(403, "Forbidden");
        const data = await req.file();
        if (!data)
            throw new HttpError(400, "No file provided");
        const buffer = await data.toBuffer();
        const logo = await uploadService.saveFile(`servers/${req.params.serverId}`, buffer, data.mimetype);
        await serverService.updateServerLogo({ serverId: req.params.serverId, logo });
        return { logo };
    },

    async deleteServer(
        req: FastifyRequest<{
            Params: { serverId: string },
        }>
    ) {
        const role = req.serverRole;
        if (!role || role.role !== 'admin')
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
        const serverId = req.serverEntity!.id;
        const userId = req.user!.id;

        if (req.serverRole)
            throw new HttpError(400, "Bad request");
        return serverService.joinServer({ userId, serverId });       
        
    },

    async leaveServer(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        const role = req.serverRole;
        if (!role)
            throw new HttpError(403, "Forbidden");
        if (role.role === 'admin') {
            const adminCount = await serverRoleRepo.countAdmins({ serverId: req.params.serverId });
            if (adminCount <= 1)
                throw new HttpError(403, "You must promote another member to admin before leaving");
        }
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
        if (!req.serverRole || req.serverRole.role !== 'admin')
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
        if (!req.serverRole || req.serverRole.role !== 'admin')
            throw new HttpError(403, "Forbidden");
        if (req.user!.id === req.body.targetUserId)
            throw new HttpError(400, "Bad request");
        return serverService.banServer({
            userId: req.body.targetUserId,
            serverId: req.params.serverId,
        });     
    },

    async unbanServer(
        req: FastifyRequest<{
            Params: { serverId: string; targetUserId: string }
        }>
    ) {
        const { targetUserId } = req.params;
        const target = await userService.getUser({ userId: targetUserId });
        if (!target)
            throw new HttpError(404, "Not found");
        if (!req.serverRole || req.serverRole.role !== 'admin')
            throw new HttpError(403, "Forbidden");
        const ban = await serverBanRepo.getServerBan({ userId: targetUserId, serverId: req.params.serverId });
        if (!ban)
            throw new HttpError(404, "Not found");
        return serverService.unbanServer({ userId: targetUserId, serverId: req.params.serverId });
    },

    async getServerBans(
        req: FastifyRequest<{
            Params: { serverId: string }
        }>
    ) {
        if (!req.serverRole)
            throw new HttpError(403, "Forbidden");
        return serverService.getServerBans({
            userId: req.user!.id,
            serverId: req.params.serverId
        });
    },

    async getUserServerChannels(
        req: FastifyRequest<{
            Params: { serverId: string }
        }>
    ) {
        if (!req.serverRole)
            throw new HttpError(403, "Forbidden");
        return serverService.getUserServerChannels({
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
        if (!req.serverRole || req.serverRole!.role !== 'admin')
            throw new HttpError(403, "Forbidden");

        try {
            return await channelService.createChannel({
                userId: req.user!.id,
                serverId: req.params.serverId,
                name: req.body.name,
                type: req.body.type
            });
        } catch (err) {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
                throw new HttpError(409, "Channel name already exists");
            throw err;
        }
    },

    async getServerMe(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        if (!req.serverRole)
            throw new HttpError(403, "Forbidden");
        return { role: req.serverRole.role };
    },

    async updateServerUser(
        req: FastifyRequest<{
            Params: { serverId: string; targetUserId: string };
            Body: { role: 'admin' | 'user' }
        }>
    ) {
        if (!req.serverRole || req.serverRole.role !== 'admin')
            throw new HttpError(403, "Forbidden");
        if (req.user!.id === req.params.targetUserId)
            throw new HttpError(400, "Bad request");
        const targetRole = await serverRoleRepo.getServerRole({
            userId: req.params.targetUserId,
            serverId: req.params.serverId
        });
        if (!targetRole)
            throw new HttpError(404, "Not found");
        return serverService.promoteUser({
            serverId: req.params.serverId,
            targetUserId: req.params.targetUserId,
            role: req.body.role
        });
    }
}









