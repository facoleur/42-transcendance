import { messageRepo } from "../repositories/message.repo";
import { MessageCreateInput, MessagesGetInput } from "../types/message";


export const messageService = {

    async create(data: MessageCreateInput) {
        // validate first
        return await messageRepo.create(data);
    },

    async get(data: MessagesGetInput) {
        // validate first
        return await messageRepo.get(data);
    }


}
