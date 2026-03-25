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
    },

    async updateServerRole(data: {
        userId: string;
        serverId: string;
        role: 'admin' | 'user';
    }) {
        return prisma.serverRole.update({
            where: {
                userId_serverId: { userId: data.userId, serverId: data.serverId }
            },
            data: { role: data.role }
        });
    },

    async countAdmins(data: { serverId: string }) {
        return prisma.serverRole.count({
            where: { serverId: data.serverId, role: 'admin' }
        });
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