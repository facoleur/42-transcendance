
import type { RequestStatus } from "../generated/prisma/enums";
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

    async createRequest(data: {
        userId: string;
        receiverId: string;

    }) {
        return prisma.request.create({
            data: {
                sender: { 
                    connect: {  id:  data.userId  }
                },
                receiver: {
                    connect: { id: data.receiverId }
                }
            }
        })
    },

    async getRequest(data: {
        requestId: string;
    }) {
        return prisma.request.findUnique({
            where: { id: data.requestId }
        });
    },

    async updateRequest(data: {
        requestId: string;
        status: RequestStatus;
    }) {
        return prisma.request.update({
            where: { id: data.requestId },
            data: { status: data.status }
        })
    },

    async deleteRequest(data: {
        requestId: string
    }) {
        return prisma.request.delete({
            where: { id: data.requestId }
        });
    },


}