import { type FastifyRequest } from "fastify";
import { serverService } from "../services/server.service";
import type { ChannelType } from "../generated/prisma/enums";


export const serverHandler = {

    async getServers(
        req: FastifyRequest
    ) {    
        if (req.user) {
            return serverService.getServers();
        }
    },

    async createServer(
        req: FastifyRequest<{ Body: { name: string }}>
    ) {
        if (req.user) {
            return serverService.createServer({
                userId: req.user.id, 
                name: req.body.name
            });
        }
    },

    async getServer(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        if (req.user) {
            return serverService.getServer({ 
                userId: req.user.id,
                serverId: req.params.serverId,
            });
        }            
    },

    async updateServer(
        req: FastifyRequest<{
            Params: { serverId: string }; 
            Body: { name: string }
        }>, 
    ) {
        if (req.user) {
            return serverService.updateServer({
                userId: req.user.id,
                serverId: req.params.serverId,
                name: req.body.name,
            });
        }
    },

 //////////////////////////////////////////
    async deleteServer(
        req: FastifyRequest<{
            Params: { serverId: string },
        }>
    ) {
        if (req.user && req.params.serverId) {
            return serverService.deleteServer({
                userId: req.user.id,
                serverId: req.params.serverId,
            });
        }
    },

    async getServerUsers(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        if (req.user) {
            const users = await serverService.getServerUsers({
                serverId: req.params.serverId
            });
            console.log("servers: ", users);
            return users;
        }
    },

    async joinServer(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        if (req.user) {
            return serverService.joinServer({
                userId: req.user.id,
                serverId: req.params.serverId
            });     
        }   
    },


    async leaveServer(
        req: FastifyRequest<{ Params: { serverId: string } }>
    ) {
        if (req.user) {
            return serverService.leaveServer({
                userId: req.user.id,
                serverId: req.params.serverId
            });     
        }   
    },

    async kickServer(
        req: FastifyRequest<{ 
            Params: { serverId: string; targetUserId: string }, 
        }>
    ) {
        if (req.user) {
            return serverService.kickServer({
                userId: req.user.id,
                serverId: req.params.serverId,
                targetUserId: req.params.targetUserId
            });     
        }   
    },

    async banServer(
        req: FastifyRequest<{
            Params: { serverId: string }, 
            Body: { targetUserId: string }
        }>
    ) {
        if (req.user) {
            return serverService.banServer({
                userId: req.user.id,
                serverId: req.params.serverId,
                targetUserId: req.body.targetUserId,
            });     
        }   
    },

    async getServerChannels(
        req: FastifyRequest<{
            Params: { serverId: string }
        }>
    ) {
        if (req.user) {
            return serverService.getServerChannels({
                userId: req.user.id,
                serverId: req.params.serverId
            })
        }
    },


    async createServerChannel(
        req: FastifyRequest<{
            Params: { serverId: string },
            Body: { name: string; type: ChannelType }
        }>
    ) {
        if (req.user) {
            return serverService.createServerChannel({
                userId: req.user.id,
                serverId: req.params.serverId,
                name: req.body.name,
                type: req.body.type
            })
        }
    }
}









