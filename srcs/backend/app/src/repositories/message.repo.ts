import prisma from "../prisma";


export const messageRepo = {

    async getMessages(data: {
        userId: string;
        channelId: string;
    }) {

        return prisma.message.findMany({
            where: { channelId: data.channelId },
            include: {
                user: { select: { id: true, username: true, avatar: true } }
            }
        });
    },

    async createMessage(data: {
        userId: string;
        channelId: string;
        text: string
    }) {

        return prisma.message.create({
            data: {
                text: data.text,
                channel: {
                    connect: { id: data.channelId }
                },
                user: {
                    connect: { id: data.userId }
                }
            },
            include: {
                user: { select: { id: true, username: true, avatar: true } }
            }
        });
    },

    async getMessage(data: {
        messageId: string;
    }) {
        return prisma.message.findUnique({
            where: { id: data.messageId },
            include: {
                user: { select: { id: true, username: true, avatar: true } }
            }
        });
    },

    async deleteMessage(data: {
        messageId: string
    }) {
        return prisma.message.delete({
            where: { id: data.messageId }
        });
    }
}
