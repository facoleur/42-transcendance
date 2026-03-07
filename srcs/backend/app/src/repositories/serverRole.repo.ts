import  prisma  from "../prisma";



export const serverRoleRepo = {


    async getUser(data: {
        userId: string;
        serverId: string
    }) {
        return prisma.serverRole.findFirst({
            where: {
                serverId: data.serverId,
                userId: data.userId
            }
        });
    }
}