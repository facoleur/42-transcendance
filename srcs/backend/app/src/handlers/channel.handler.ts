import { type FastifyRequest } from "fastify";
import { channelService } from "../services/channel.service";
import { HttpError } from "../errors";
import type { ChannelType } from "../generated/prisma/enums";
import { redis } from "../redis";


export const channelHandler = {

    async validate(req: FastifyRequest<{
        Params: { channelId: string }
    }>) {
        const { channelId } = req.params;
        const userId = req.user!.id;
        if (!channelId)
            throw new HttpError(400, "Bad request");
        const channel = await channelService.getChannel({
            channelId,
            userId,
        });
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
    },

    async getChannels(req: FastifyRequest) {
        
        return channelService.getChannels({
            userId: req.user!.id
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
        const channel = await channelService.createChannel({
            name: name,
            userId: req.user!.id,
            type,
            serverId: serverId,
        });
        return channel;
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
        return channelService.updateChannel({
            userId: req.user!.id,
            channelId: req.channel!.id,
            name: req.body.name,
        });        
    },

    async deleteChannel(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
       return channelService.deleteChannel({
            userId: req.user!.id,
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

