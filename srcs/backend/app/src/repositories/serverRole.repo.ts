import  prisma  from "../prisma";



export const serverRoleRepo = {


    async getRoleById(data: {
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

    async getRoles(data: {
        serverId: string
    }) {
        return prisma.serverRole.findMany({
            where: {
                serverId: data.serverId
            }
        })
    }
}