import type { ChannelType } from "../generated/prisma/enums";
import prisma from "../prisma";

export const serverRepo = {
    
    async createServer(data: {
        name: string;
        userId: string
    }) {
        return prisma.server.create({
            data: {
                name: data.name,
                roles: {
                    create: {
                        userId: data.userId,
                        role: "admin"
                    }
                }
            },
        });    
    },

    async getServers() {
        return prisma.server.findMany();
    },

    async getUserServers(data: {
        userId: string
    }) {
        const servers = await prisma.server.findMany({
            where: {
                roles: {
                    some: { userId: data.userId }
                }
            },
            select: {
                id: true,
                name: true,
                logo: true,
                roles: {
                    where: {
                        userId: data.userId
                    },
                    select: {
                        role: true
                    }
                }
            }
        });
        return servers.map(server => ({
            id: server.id,
            name: server.name,
            logo: server.logo,
            role: server.roles[0]?.role
        }));
    },

    async getServer(data: { 
        serverId: string; 
    }) {
        return prisma.server.findUnique({
            where: {
                id: data.serverId,
            },               
        });
    },

    async updateServer(data: {
        serverId: string;
        name?: string;
        logo?: string;
    }) {
        return prisma.server.update({
            where: { id: data.serverId },
            data: {
                ...(data.name !== undefined && { name: data.name }),
                ...(data.logo !== undefined && { logo: data.logo }),
            }
        });
    },

    async deleteServer(data: {
        serverId: string
    }) {
        return prisma.server.delete({
            where: { 
               id: data.serverId,
            }
        })
    },

    async getServerUsers(data :{
        serverId: string;
    }) {
        const roles =  await prisma.serverRole.findMany({
            where: {
                serverId: data.serverId
            },
            select: {
                role: true,
                user: true
            }
        });
        return roles.map(r => ({ ...r.user, role: r.role }));
    },

    async joinServer(data: {
        userId: string;
        serverId: string
    }) {
        return prisma.server.update({
            where: { id: data.serverId },
            data: {
                roles: {
                    create: {
                        userId: data.userId,
                        role: "user"
                    }
                }
            },
           
        });         
    },

    async leaveServer(data: {
        userId: string;
        serverId: string
    }) {
        return prisma.server.update({
            where: { id: data.serverId },
            data: {
                roles: {
                    delete: {
                        userId_serverId: {
                            userId: data.userId,
                            serverId: data.serverId
                        }
                    }
                }
            }
        })
    },

    async kickServer(data: {
        serverId: string;
        targetUserId: string;
    }) {
        return prisma.server.update({
            where: { id: data.serverId },
            data: {
                roles: {
                    delete: { 
                        userId_serverId: {
                            userId: data.targetUserId,
                            serverId: data.serverId
                        }
                     }
                }
            }
        })
    },

  

}