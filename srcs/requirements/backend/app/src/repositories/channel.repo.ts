
import prisma  from "../prisma";

export const channelRepo = {

    async getChannels(
        data: { 
            userId: string 
        }
    ) {
        return prisma.channel.findMany({
            where: {
                users: {
                    some: { id: data.userId }
                }
            }
        }); 
    },

    async createChannel(data: {
        name: string;
        userId: string;
        type: string;
        friendId: string;
        serverId: string;
    }) {

        const userConnections = [{ id: data.userId }];
        if (data.friendId)
            userConnections.push({ id: data.friendId });

        return prisma.channel.create({
            data: {
                name: data.name ?? "dm",
                users: { connect: userConnections },
                ...(data.serverId && {
                    server: { connect: { id: data.serverId } }
                }),
                type: data.type                    
            },
            include: {
                users: true
            }
        });
    },

   

    async getChannel(
        data: { 
            channelId: string; 
            userId: string 
        }
    ) {
        return prisma.channel.findUnique({
            where: {
                id: data.channelId,
                users: {
                    some: { id: data.userId }
                }                
            }
        }); 
    },

    async editChannel(
        data: { 
            channelId: string; 
            userId: string;
            name: string
        }
    ) {
        return prisma.channel.update({
            where: {
                id: data.channelId,
                users: {
                    some: { id: data.userId }
                }                
            },
            data: { name: data.name }
        }); 
    },


    async deleteChannel(
        data: {
            channelId: string;
            userId: string;
        }
    ) {
        return prisma.channel.delete({
            where: { 
                id: data.channelId,
                users: {
                    some: { id: data.userId }
                }
            },
        
        })
    }
}

