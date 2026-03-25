import { connect } from "node:http2";
import prisma from "../prisma";


export const serverBanRepo = {

    async getServerBan(data: {
        userId: string;
        serverId: string;
    }) {
        return prisma.serverBan.findUnique({
            where: {
                userId_serverId: {
                    userId: data.userId,
                    serverId: data.serverId
                }
            }
        });
    },

    async getUserServersBans(data: {
        userId: string;
    }) {
        const bans = await prisma.serverBan.findMany({
            where: { 
                userId: data.userId
            },
            select: {
                server: {
                    select: {
                        id: true,
                        name: true
                    },
                }
            }
        });
        return bans.map(ban => ban.server);
    },

    async getServerBans(data: {
        serverId: string;
    }) {
        const bans = await prisma.serverBan.findMany({
            where: {
                serverId: data.serverId
            },
            select: {
                user: {
                    select: {
                        id: true,
                        username: true
                    }
                }
            }
        });
        return bans.map(ban => ban.user);
    },


    async createServerBan(data: {
        userId: string;
        serverId: string;
    }) {
        return prisma.serverBan.create({
            data: {
                server: {
                    connect: { id: data.serverId }
                },
                user: {
                    connect: { id: data.userId }
                }
            }
        })
    },

    async deleteServerBan(data: {
        userId: string;
        serverId: string;
    }) {
        return prisma.serverBan.delete({
            where: {
                userId_serverId: {
                    userId: data.userId,
                    serverId: data.serverId
                }
            }
        });
    }
}