
import { connect } from "node:http2";
import prisma from "../prisma";


export const messageRepo = {
    

    async getMessages(data: {
        userId: string,
    }) {

        return prisma.message.findMany({
            where: {
                userId: data.userId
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
            }
        });
    },

    async getMessage(data: {
        messageId: string;
    }) {

        return prisma.message.findUnique({
            where: { id: data.messageId }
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