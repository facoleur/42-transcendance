import { pub } from "../redis";
import { messageRepo } from "../repositories/message.repo";


export const messageService = {

    async getMessages(data: {
        userId: string;
        channelId: string;
    }) {
        return messageRepo.getMessages(data);
    },

    async createMessage(data: {
        userId: string;
        channelId: string;
        text: string;
    }) {
        const msg = await messageRepo.createMessage(data);
        pub.publish("message:created", JSON.stringify(msg));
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
