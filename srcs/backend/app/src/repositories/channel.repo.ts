
import { connect } from "node:http2";
import prisma  from "../prisma";
import type { ChannelType } from "../generated/prisma/enums";

export const channelRepo = {

    async getChannels(data: { 
        userId: string 
    }) {
        return prisma.channel.findMany({
            where: {
                users: {
                    some: { id: data.userId }
                }
            }
        }); 
    },

    async createChannel(data: {
        name?: string | null;
        userId: string;
        type: ChannelType;
        serverId?: string | null;
        friendId?: string | null;
    }) {
        
        const connectUsers = data.type === 'dm' && data.friendId
            ? [{ id: data.userId }, { id: data.friendId }]
            : undefined;
        return prisma.channel.create({
            data: {
                ...(data.name && { name: data.name }),
                type: data.type,
                ...(data.serverId && { serverId: data.serverId }),
                ...(connectUsers && { users: { connect: connectUsers } })
            }
        });
    },

   

    async getChannel(data: { 
        channelId: string; 
        userId: string 
    }) {
        return prisma.channel.findUnique({
            where: {
                id: data.channelId          
            }
        }); 
    },

    async updateChannel(data: {
        channelId: string;
        name: string;
    }) {
        return prisma.channel.update({
            where: { id: data.channelId },
            data: { name: data.name }
        })
    },



    async deleteChannel(data: {
        channelId: string;
        userId: string;
    }) {
        return prisma.channel.delete({
            where: { id: data.channelId },
        })
    },

    async getChannelMessages(data: {
        channelId: string
    }) {
        return prisma.message.findMany({
            where: {
                channelId: data.channelId
            }
        });
    },

    async createChannelMessage(data: {
        text: string;
        channelId: string;
        userId: string
    }) {
        return prisma.message.create({
            data: {
                text: data.text,
                channel: { connect: { id: data.channelId } },
                user: { connect: { id: data.userId } }
            },
            select: {
                id: true,
                text: true,
                channelId: true,
                userId: true,
                createdAt: true
            }
        })
    },

    async getChannelUsers(data: {
        channelId: string
    }) {
        const channel = await prisma.channel.findUnique({
            where: { id: data.channelId },
            select: { users: true }
        });
        return channel?.users;
    },

    async createDmChannel(data: {
        userId: string;
        friendId: string
    }) {
        return prisma.channel.create({
            data: {
                type: "dm",
                users: {
                    connect: [ {id: data.userId}, { id: data.friendId }]
                }
            }
        })
    }
}

