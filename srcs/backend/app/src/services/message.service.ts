import { HttpError } from "../errors";
import { redis } from "../redis";
import { messageRepo } from "../repositories/message.repo";
import { channelService } from "./channel.service";


export const messageService = {

    async getMessages(data: {
        userId: string;
    }) {
        return messageRepo.getMessages(data);
    },

    async createMessage(data: {
        userId: string;
        channelId: string;
        text: string;
    }) {
        if (!data.channelId)
            throw new HttpError(400, "Bad request");
        const channel = await channelService.getChannel({
            userId: data.userId,
            channelId: data.channelId
        });
        if (!channel)
            throw new HttpError(404, "Not found");
        const users = await channelService.getChannelUsers({
            channelId: data.channelId,
            serverId: channel.serverId ?? "",
            type: channel.type,
        })
        if (!(users?.some(u => u.id === data.userId)))
            throw new HttpError(403, "Forbidden");

        const msg = await messageRepo.createMessage(data);
        redis.publish("message:created", JSON.stringify(msg));

        return msg;
    },

    async getMessage(data: {
        messageId: string
    }) {
        return messageRepo.getMessage(data);
    },    
    

    async deleteMessage(data: {
        messageId: string
    }) {
        return messageRepo.deleteMessage(data);
    }
}
