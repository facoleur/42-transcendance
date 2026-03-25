import prisma  from "../prisma";
import type { ChannelType } from "../generated/prisma/enums";

export const channelRepo = {

    // async getChannels(data: { 
    //     userId: string,
    // }) {
    //     return prisma.channel.findMany({
    //         where: {
    //             OR: [
    //                 {
    //                     server: {
    //                         roles: {
    //                             some: {
    //                                 user: { id: data.userId }
    //                             }
    //                         }
    //                     }
    //                 },
    //                 {
    //                     serverId: null,
    //                     users: {
    //                         some: { id: data.userId }
    //                     }
    //                 }
    //             ]
    //         }
    //     }); 
    // },


    async getUserChannels(data: {
        userId: string
    }) {
        return prisma.channel.findMany({
            where: {
                OR: [
                    {
                        type: "dm",
                        users: {
                            some: { id: data.userId },
                        }
                    },
                    {
                        type: { in: ["text", "voice"] },
                        server: {
                            roles: {
                                some: { userId: data.userId }
                            }
                        }
                    }
                ]
            },
            include: {
                users: {
                    where: { id: { not: data.userId } },
                    select: { id: true, username: true, avatar: true }
                }
            }
        })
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

   

    async getServerChannels(data: {
        serverId: string;
    }) {
        return prisma.channel.findMany({
            where: { serverId: data.serverId }
        });
    },

    async getChannel(data: {
        channelId: string;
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
    }) {
        return prisma.channel.delete({
            where: { id: data.channelId },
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


}

