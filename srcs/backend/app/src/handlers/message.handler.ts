import type { FastifyRequest } from "fastify";
import { messageService } from "../services/message.service";
import { HttpError } from "../errors";


export const messageHandler = {

    async validate(
        req: FastifyRequest<{ Params: { messageId: string } }>
    ) {
        const { messageId } = req.params;
        const userId = req.user!.id;
        if (!messageId)
            throw new HttpError(400, "Bad request");
        const message = await messageService.getMessage({ messageId });
        if (!message)
            throw new HttpError(404, "Not found");
        if (message.userId !== userId)
            throw new HttpError(403, "Forbidden");
        req.message = message;

    },

    async getMessages(req: FastifyRequest) {
        return messageService.getMessages({
            userId: req.user!.id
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
        return messageService.createMessage({
            userId: req.user!.id,
            text: req.body.text,
            channelId: req.body.channelId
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