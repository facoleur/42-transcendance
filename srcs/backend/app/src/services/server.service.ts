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


    async getServersMe(data: {
        userId: string
    }) {        
        return serverRepo.getServersMe(data);
    },

    async getServer(data: {
        serverId: string;
    }) {   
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
        userId: string
    }) {
        return serverRepo.getServerUsers(data);
    },

    async joinServer(data: {
        userId: string;
        serverId: string;
    }) {
        const isMember = await serverRoleRepo.getRoleById(data);
        if (!isMember)
            return serverRepo.joinServer(data);
        throw new HttpError(400, "Bad request");
    },

  
    async leaveServer(data: {
        userId: string;
        serverId: string
    }) {
        return serverRepo.leaveServer(data);
    },

    async kickServer(data: {
        userId: string;
        serverId: string;
        targetUserId: string
    }) {
        return serverRepo.kickServer(data);
    },

    async banServer(data: {
        userId: string;
        serverId: string;
        targetUserId: string
    }) {
        return serverRepo.banServer(data);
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

}
