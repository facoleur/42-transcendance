
import { prisma } from "../prisma";
import { RequestsGetInput } from "../types/request";

export interface RequestCreateInput {
    senderId: string;
    receiverId: string;
}

export const requestRepo = {
    
    async create(data: RequestCreateInput) {
        try {
            const request = await prisma.request.create({
                data: {
                    sender: {
                        connect: { id: data.senderId },            
                    },
                    receiver: {
                        connect: { id: data.receiverId },
                    },
                    status: "pending"
                }
            });
            return ({ ok: true, data: request});
            
        } catch (err) {
            return ({ ok: false, error: { message: "Error" }})
        }
    },

    async accept(data: RequestCreateInput) {

        try {

            const request = await prisma.request.findFirst({
                where: {
                    OR: [
                        { senderId: data.senderId, receiverId: data.receiverId },
                        { senderId: data.receiverId, receiverId: data.senderId }
                    ]
                }
            });

            if (request) {
                return prisma.request.update({
                    where: { id: request.id },
                    data: { status: 'accepted' }
                });
            } else {
                /////
                
            }
        } catch (err) {
            ///
            console.log("[ERROR] requestRepo/accept");
        }
        
    },

    async get(data: RequestsGetInput) {

        try {
            const requests = await prisma.request.findMany({
                where: {
                    ...(data.receiverId && { receiverId: data.receiverId }),
                    ...(data.requestId && { id: data.requestId }),
                    ...(data.senderId && { senderId: data.senderId }),
                    ...(data.status && { status: data.status })
                }
            });

            return { ok: true, data: requests };
        } catch (err) {
            return { ok: false, error: { message: "Error" }};
        }
    }
}