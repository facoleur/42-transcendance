import { pub } from "../redis";
import { serverRepo } from "../repositories/server.repo";
import { serverBanRepo } from "../repositories/serverBan.repo";
import { serverRoleRepo } from "../repositories/serverRole.repo";
import { channelRepo } from "../repositories/channel.repo";

export const serverService = {

    async createServer(data: {
        name: string;
        userId: string
    }) {
        const userId = data.userId;
        const server = await serverRepo.createServer(data);
        pub.publish("server:created", JSON.stringify({...server,  userId }));
        return server;
    },

    async getServers() {        
        return serverRepo.getServers();
    },


    async getServersMe(data: {
        userId: string
    }) {        
        return serverRepo.getUserServers(data);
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
        return serverRepo.updateServer(data);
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
        const { userId, serverId } = data;

        const server = await serverRepo.joinServer({ userId, serverId });       
        pub.publish("server:joined", JSON.stringify({...server, userId }));   
        return server;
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
    }) {
        
        return serverBanRepo.createServerBan({
            userId: data.userId,
            serverId: data.serverId
        });
    },

    async getServerBans(data: {
        userId: string;
        serverId: string;
    }) {
        return serverBanRepo.getServerBans({
            serverId: data.serverId
        });
    },

    async unbanServer(data: {
        userId: string;
        serverId: string;
    }) {
        return serverBanRepo.deleteServerBan(data);
    },

    async promoteUser(data: {
        serverId: string;
        targetUserId: string;
        role: 'admin' | 'user';
    }) {
        return serverRoleRepo.updateServerRole({
            userId: data.targetUserId,
            serverId: data.serverId,
            role: data.role
        });
    },

    async getUserServerChannels(data: {
        userId: string;
        serverId: string;
    }) {
        return channelRepo.getServerChannels({ serverId: data.serverId });
    },

}
