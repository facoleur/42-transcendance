
import prisma from "../prisma";


export const messageRepo = {
    
    // async create(data: MessageCreateInput) {

    //     try {
    //         const message = await prisma.message.create({
    //             data: {
    //                 text: data.text,
    //                 user: { connect: { id: data.userId } },
    //                 channel: { connect: { id: data.channelId } }
    //             },
    //             include: {
    //                 user: true
    //             }
    //         });
            
    //         return { ok: true, data: message }

    //     } catch (err) {            
    //         return { ok: false, error: { message: "Error" } }
    //     }
    // },

    // async get(data: MessagesGetInput) {

    //     try {
    //         const messages = await prisma.message.findMany({
    //             where: {
    //                 ...(data.userId && { userId: data.userId}),
    //                 ...(data.channelId && { channelId: data.channelId }),
    //                 ...(data.messageId && { id: data.messageId })
    //             }
    //         });
    //         return { ok: true, data: messages }
    //     } catch (err) {
    //         return { ok: false, error: { messahe: "Error" }}
    //     }
    // }
}