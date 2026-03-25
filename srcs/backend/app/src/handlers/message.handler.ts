import type { FastifyRequest } from "fastify";
import { messageService } from "../services/message.service";
import { HttpError } from "../errors";
import { channelService } from "../services/channel.service";
import { serverRoleRepo } from "../repositories/serverRole.repo";


export const messageHandler = {

    async validate(
        req: FastifyRequest<{ Params: { messageId: string } }>
    ) {
        const { messageId } = req.params;
        const userId = req.user!.id;
        const message = await messageService.getMessage({ messageId });
        if (!message)
            throw new HttpError(404, "Not found");
        if (message.userId !== userId)
            throw new HttpError(403, "Forbidden");
        req.message = message;
    },

    async getMessages(req: FastifyRequest) {
        return messageService.getMessages({
            userId: req.user!.id,
            channelId: req.channel!.id
        });
    },

    async createMessage(
        req: FastifyRequest<{
            Body: {
                text: string;
                channelId: string;
            },
        }>
    ) {
        const { text, channelId } = req.body;
        const userId = req.user!.id;
        const channel = await channelService.getChannel({ channelId });
        if (!channel)
            throw new HttpError(404, "Not found");
        if (channel.serverId) {
            const roles = await serverRoleRepo.getServerRole({ userId, serverId: channel.serverId});
            if (!roles)
                throw new HttpError(403, "Forbidden");
        }
        return messageService.createMessage({
            userId,
            text,
            channelId: channel.id
        });
    },

    async getMessage(
        req: FastifyRequest<{ 
            Params: {
                messageId: string
            }
        }>
    ) {
        return req.message;
    },

    async deleteMessage(
        req: FastifyRequest<{ 
            Params: { 
                messageId: string 
            } 
        }>
    ) {
        return messageService.deleteMessage({
            messageId: req.params.messageId
        });
    },
}