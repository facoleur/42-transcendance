
import  prisma  from "../prisma";

export const requestRepo = {
    
    async createRequest(data: {
        userId: string;
        receiverId: string;

    }) {
        return prisma.request.create({
            data: {
                sender: { connect: { id: data.userId } },
                receiver: { connect: { id: data.receiverId } }
            }
        });
    },

    async getRequest(data: {
        senderId: string;
        receiverId: string
    }) {
        return prisma.request.findUnique({
            where: { 
                senderId_receiverId: {
                    senderId: data.senderId,
                    receiverId: data.receiverId
                }
            }
        });
    },


    async deleteRequest(data: {
        requestId: string
    }) {
        return prisma.request.delete({
            where: { id: data.requestId }
        });
    },


    async getUserRequestsSent(data: {
        userId: string;
    }) {
        return prisma.request.findMany({
            where: { senderId: data.userId },
            include: {
                receiver: { select: { id: true, username: true, avatar: true } }
            }
        });
    },

    async getUserRequestsReceived(data: {
        userId: string;
    }) {
        return prisma.request.findMany({
            where: { receiverId: data.userId },
            include: {
                sender: { select: { id: true, username: true, avatar: true } }
            }
        });
    },


}