import { prisma } from "../prisma";



export const serverRoleRepo = {


     async canCreateChannel(userId: string, serverId: string | null) {
        if (!serverId)
            return true;
        const role = await prisma.serverRole.findFirst({
            where: {
                userId,
                serverId
            }
        });
        if (!role)
            return false;
        return ["owner", "admin"].includes(role.role);
    }
}