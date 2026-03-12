import { HttpError } from "../errors";
import { ChannelType, Prisma } from "../generated/prisma/client";
import { redis } from "../redis";
import { channelRepo } from "../repositories/channel.repo";
import { serverRepo } from "../repositories/server.repo";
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
        type: ChannelType;
        serverId: string;
    }) {        
       
        const role = await serverRoleRepo.getRoleById({
            userId: data.userId,
            serverId: data.serverId
        });
        console.log("role in channelservice: ", role);
        if (!role || role.role !== 'owner')
            throw new HttpError(403, "Forbidden");
        
        try {
            const channel = await channelRepo.createChannel(data);
            redis.publish("channel:created", JSON.stringify(channel));
            return channel;
        } catch(err: any) {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
                throw new HttpError(409, "Channel name already exists")
        }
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
        try {
            const channel = await channelRepo.updateChannel(data);
            return channel;
        } catch (err) {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
                throw new HttpError(409, "Channel name already exists");
        }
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
        return channelRepo.getChannelMessages(data);
    },


    async createChannelMessage(data: {
        channelId: string;
        userId: string;
        text: string
    }) {
        return channelRepo.createChannelMessage(data);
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

    async createDmChannel(data: {
        userId: string;
        friendId: string
    }) {
        return channelRepo.createDmChannel(data);
    }



}


