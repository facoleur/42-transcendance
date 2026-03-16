import { ChannelType, Prisma } from "../generated/prisma/client";
import { pub } from "../redis";
import { channelRepo } from "../repositories/channel.repo";
import { serverRepo } from "../repositories/server.repo";
import { messageService } from "./message.service";

export const channelService = {

    async getUserChannels(data: { 
        userId: string,
    }) {
        return channelRepo.getUserChannels(data);
    },

    async createChannel(data: {
        name?: string | null;
        userId: string;
        type: ChannelType;
        serverId?: string | null;
        friendId?: string | null;
    }) {        
        const channel = await channelRepo.createChannel(data);
        if (channel.type === 'dm') {
            pub.publish(
                "channel:created", 
                JSON.stringify({...channel, users: [data.userId, data.friendId]})
            );
        } else {
            pub.publish(
                "channel:created", 
                JSON.stringify(channel)
            );
        } 
        return channel;
    },

    async getChannel(data: { 
        channelId: string; 
    }) {
        return channelRepo.getChannel(data);
    },

    async updateChannel(data: { 
        channelId: string; 
        userId: string;
        name: string
    }) {
        return channelRepo.updateChannel(data);
    },

    async deleteChannel(data: {
        channelId: string;
    }) {
        return channelRepo.deleteChannel(data);
    },    

    async getChannelMessages(data: {
        channelId: string;
        userId: string;
    }) {
        return messageService.getMessages(data);
    },


    async createChannelMessage(data: {
        channelId: string;
        userId: string;
        text: string
    }) {
        return messageService.createMessage(data);
    },


    async getChannelUsers(data: {
        channelId: string;
        serverId: string;
        type: string;
    }) {
        let users;

        if (data.type === 'dm') {
            users = await channelRepo.getChannelUsers({
                channelId: data.channelId
            });
        } else {
            users = await serverRepo.getServerUsers({
                serverId: data.serverId
            });
        }
        return users;
    },

}


