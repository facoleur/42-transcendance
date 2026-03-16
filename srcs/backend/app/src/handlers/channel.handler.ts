import { type FastifyRequest } from "fastify";
import { channelService } from "../services/channel.service";
import { HttpError } from "../errors";
import type { ChannelType } from "../generated/prisma/enums";
import { serverService } from "../services/server.service";
import { Prisma } from "../generated/prisma/client";
import { serverRoleRepo } from "../repositories/serverRole.repo";


export const channelHandler = {

    async validate(req: FastifyRequest<{
        Params: { channelId: string }
    }>) {
        const { channelId } = req.params;
        const userId = req.user!.id;
        if (!channelId)
            throw new HttpError(400, "Bad request");
        const channel = await channelService.getChannel({ channelId });
        if (!channel) 
            throw new HttpError(404, "Not found");

        const users = await channelService.getChannelUsers({
            channelId: channelId,
            serverId: channel.serverId ?? "",
            type: channel.type,
        });
        if (!(users?.some(u => u.id === userId)))
            throw new HttpError(403, "Forbidden");
        req.channel = channel;
        if (!channel.serverId)
            req.serverRole = null;
        else {
            req.serverRole = await serverRoleRepo.getServerRole({ 
                userId, serverId: channel.serverId!
            });
        }
    },

    async getChannels(req: FastifyRequest) {
        
        return channelService.getUserChannels({
            userId: req.user!.id,
        });        
    },

    async createChannel(
        req: FastifyRequest<{
            Body: { 
                name: string; 
                type: ChannelType; 
                serverId: string }
        }>
    ) {
        const { name, type, serverId } = req.body;
       
        const server = await serverService.getServer({ serverId });
        if (!server)
            throw new HttpError(400, "Bad request");
        const role = await serverRoleRepo.getServerRole({
            userId: req.user!.id,
            serverId,
        });
        if (!role || role.role !== 'admin')
            throw new HttpError(403, "Forbidden");
        try {
            const channel = await channelService.createChannel({
                name,
                userId: req.user!.id,
                type,
                serverId
            });
            return channel;
        } catch (err: any) {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
                throw new HttpError(409, "Channel name already exists")
        }
    },

    async getChannel(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
        return req.channel;
    },

    async updateChannel(
        req: FastifyRequest<{
            Params: { channelId: string },
            Body: { name: string }
        }>
    ) {      
        if (!req.serverRole || req.serverRole.role !== 'owner')
            throw new HttpError(403, "Forbidden"); 
        try {
            const channel = await channelService.updateChannel({
                userId: req.user!.id,
                channelId: req.channel!.id,
                name: req.body.name,
            });
            return channel;
        } catch (err: any) {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
                throw new HttpError(409, "Channel name already exists");
        }        
    },

    async deleteChannel(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
        const channel = req.channel!;
        if (channel.serverId) {
            const role = await serverRoleRepo.getServerRole({ 
                serverId: channel.serverId, 
                userId: req.user!.id
            });
            if (!role || role.role !== 'admin')
                throw new HttpError(403, "Forbidden");
        }
        return channelService.deleteChannel({
            channelId: req.params.channelId
        });
    },

    async getChannelMessages(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
        return channelService.getChannelMessages({
            userId: req.user!.id,
            channelId: req.params.channelId
        });      
    },

    async createChannelMessage(
        req: FastifyRequest<{ 
            Params: { channelId: string },
            Body: { text: string }
        }>
    ) {
        return channelService.createChannelMessage({
            userId: req.user!.id,
            channelId: req.params.channelId,
            text: req.body.text
        });
       
    },

    async getChannelUsers(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
        
        return channelService.getChannelUsers({
            channelId: req.params.channelId,
            serverId: req.channel!.serverId ?? "",
            type: req.channel!.type
        });
    },


}

