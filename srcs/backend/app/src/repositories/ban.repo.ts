import prisma from "../prisma";


export const banRepo = {

    async findBan(data: {
        serverId: string;
        userId: string
    }) {
        return prisma.ban.findFirst({
            where: {
                serverId: data.serverId,
                userId: data.userId
            }
        })
    }
}