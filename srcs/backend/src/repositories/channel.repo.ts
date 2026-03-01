
import { prisma } from "../prisma";
import { ChannelCreateInput, ChannelsGetInput } from "../types/channel";


export const channelRepo = {

    async create(data: ChannelCreateInput) {

        const userConnections = [{ id: data.userId }];
        if (data.friendId)
            userConnections.push({ id: data.friendId });

        try {
            const channel = await prisma.channel.create({
                data: {
                    name: data.name ?? "dm",
                    users: { connect: userConnections },
                    ...(data.serverId && {
                        server: { connect: { id: data.serverId } }
                    })                    
                },
                include: {
                    users: true
                }
            });
            return { ok: true, data: channel };
        } catch (err) {
            return { ok: false, error: { message: "Error"} };
        }
    },

    async get(data: ChannelsGetInput) {

        try {
            const channels = await prisma.channel.findMany({
                where: {
                    ...(data.channelName && { name: data.channelName }),
                    ...(data.userId && {
                        users: { some: { id: data.userId }}
                    }),
                    ...(data.serverId && { serverId: data.serverId })
                }
            })
            return { ok: true, data: channels };
        } catch (err) {
            return { ok: false, error: { message: "Error" }};
        }

        
    },

}

