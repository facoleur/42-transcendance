import  prisma  from "../prisma";

export const serverRoleRepo = {

    async getServerRole(data: {
        userId: string;
        serverId: string
    }) {
        return prisma.serverRole.findUnique({
            where: {
                userId_serverId: {
                    serverId: data.serverId,
                    userId: data.userId
                }
            }
        });
    },

    async getUserServersRoles(data: {
        userId: string;
    }) {
        return prisma.serverRole.findMany({
            where: { userId: data.userId }
        })
    }

    

    // async getRoles(data: {
    //     serverId: string
    // }) {
    //     return prisma.serverRole.findMany({
    //         where: {
    //             serverId: data.serverId
    //         }
    //     })
    // }
}