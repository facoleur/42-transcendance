
import  prisma  from "../prisma";

export const requestRepo = {
    
    async getRequests(data: {
        userId: string
    }) {
        return prisma.request.findMany({
            where: {
                OR: [
                    { senderId: data.userId },
                    { receiverId: data.userId }
                ]
            }
        });            
    },

    async findById(data: {
        requestId: string;
    }) {
        return prisma.request.findUnique({
            where: { id: data.requestId }
        });
    },

    async find(data: {
        userId1: string;
        userId2: string;
    }) {
        return prisma.request.findFirst({
            where: {
                OR: [
                    { senderId: data.userId1, receiverId: data.userId2 },
                    { receiverId: data.userId2, senderId: data.userId1 },
                ]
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

    async sendRequest(data: {
        userId: string;
        targetUserId: string
    }) {
        return prisma.request.create({
            data: { 
                senderId: data.userId,
                receiverId: data.targetUserId,
                status: "pending"
            }
        });            
    },
    async acceptRequest(data: {
        requestId: string;
    }) {
        return prisma.request.update({
            where: { 
                id: data.requestId             
            },
            data: {
                status: "accepted"
            }
        });            
    },


    async cancelRequest(data: {
        requestId: string
    }) {
        return prisma.request.update({
            where: { id: data.requestId },
            data: { status: "cancelled" }
        });            
    },


}