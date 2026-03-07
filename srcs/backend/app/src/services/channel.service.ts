import { channelRepo } from "../repositories/channel.repo";
import { serverRoleRepo } from "../repositories/serverRole.repo";

export const channelService = {

    async getChannels(data: { 
        userId: string 
    }) {
        return channelRepo.getChannels(data);
    },

    async createChannel(data: {
        name: string;
        userId: string;
        type: string;
        friendId: string;
        serverId: string;
    }) {
        // if (!(await serverRoleRepo.canCreateChannel(data.userId, data.serverId ?? null))) {
        //     throw new Error("Permission denied");
        // }
        
        return channelRepo.createChannel(data);
    },

    async getChannel(data: { 
        channelId: string; 
        userId: string 
    }) {
        return channelRepo.getChannel(data);
    },

    async updateChannel(data: { 
        channelId: string; 
        userId: string;
        name: string
    }) {
        // return channelRepo.editChannel(data);
    },

    async deleteChannel(data: {
        channelId: string;
        userId: string;
    }) {
        return channelRepo.deleteChannel(data);
    },    

    async getChannelMessages(data: {
        channelId: string;
        userId: string;
    }) {
        // return channelRepo.getChannel(data);
    },


    async createChannelMessage(data: {
        channelId: string;
        userId: string;
    }) {
        // return channelRepo.deleteChannel(data);
    },


    async getChannelUsers(data: {
        channelId: string;
        userId: string;
    }) {
        // return channelRepo.deleteChannel(data);
    }

}


