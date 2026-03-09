import { HttpError } from "../errors";
import { ChannelType, Prisma } from "../generated/prisma/client";
import { serverRepo } from "../repositories/server.repo";
import { serverRoleRepo } from "../repositories/serverRole.repo";

export const serverService = {

    async createServer(data: {
        name: string;
        userId: string
    }) {

        if (!data.name)
            throw new HttpError(400, "Server name required");
        try {
            const server = await serverRepo.createServer(data);
            return server;
        } catch(err: any) {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
                throw new HttpError(409, "Server name already exists")
        }
    },

    async getServers() {        
        return serverRepo.getServers();
    },

    async getServer(data: {
        serverId: string;
        userId: string
    }) {   
        if (!data.serverId)
            throw new Error("Server ID is required");
        return serverRepo.getServer(data);
    },

    async updateServer(data: { 
        serverId: string; 
        userId: string;
        name: string
    }) {
        if (data.name) {
            try {
                const server = await serverRepo.updateServer(data);
                return server;
            } catch (err) {
                if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
                    throw new HttpError(409, "Server name already exists")
            }
        }            
        return serverRepo.getServer({
            userId: data.userId,
            serverId: data.serverId
        });

    },

    async deleteServer(data: {
        userId: string;
        serverId: string
    }) {
        return serverRepo.deleteServer(data);
    },

    async getServerUsers(data: {
        serverId: string;
    }) {
        return serverRepo.getServerUsers(data);
    },

    async joinServer(data: {
        userId: string;
        serverId: string;
    }) {
        const role = await serverRoleRepo.getRoleById(data);
        if (!role)
            return serverRepo.joinServer(data);
        return serverRepo.getServer(data);
    },

  
    async leaveServer(data: {
        userId: string;
        serverId: string
    }) {
        const role = await serverRoleRepo.getRoleById(data);
        console.log("user role in delete: ", role);
        if (!role)
            throw new HttpError(401, "Unauthorized");
        if (role.role !== 'owner')
            return serverRepo.leaveServer(data);

        return serverRepo.getServer(data);
    },

    async kickServer(data: {
        userId: string;
        serverId: string;
        targetUserId: string
    }) {
        const role = await serverRoleRepo.getRoleById(data);
        console.log("user role in kick: ", role);
        if (role && role.role === "owner" && data.userId != data.targetUserId)
            return serverRepo.kickServer(data);
        if (role && role.role !== "owner")
            throw new HttpError(403, "Forbidden");
        if (data.userId === data.targetUserId)
            throw new HttpError(409, "Can't kick yourself")
        throw new HttpError(500, "Error");
    },

    async banServer(data: {
        userId: string;
        serverId: string;
        targetUserId: string
    }) {
        if (data.targetUserId) {
            const role = await serverRoleRepo.getRoleById(data);
            console.log("user role in ban: ", role);
            if (role && role.role === "owner" && data.userId != data.targetUserId)
                return serverRepo.banServer(data);
            if (role && role.role !== 'owner')
                throw new HttpError(403, "Forbidden");
            if (data.userId === data.targetUserId)
                throw new HttpError(409, "Can't ban yourself");
        }
        throw new HttpError(500, "Error");        
    },

    async getServerChannels(data: {
        userId: string;
        serverId: string;
    }) {
        const role = await serverRoleRepo.getRoleById(data);
        console.log("user role in get server channels: ", role);
        if (!role) 
            throw new HttpError(403, "Forbidden");
        return serverRepo.getServerChannels(data);
    },

    async createServerChannel(data: {
        userId: string;
        serverId: string;
        name: string;
        type: ChannelType
    }) {
        if (!data.type || (data.type !== 'voice' && data.type !== 'text'))
            throw new HttpError(400, "invalid payload");
        return serverRepo.createServerChannel(data);
    },


}
