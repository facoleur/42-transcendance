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
                ownerId: data.userId,
                roles: {
                    create: {
                        userId: data.userId,
                        role: "owner"
                    }
                }
            },
        });    
    },

    async getServers() {
        return prisma.server.findMany();
    },

    async getServersMe(data: {
        userId: string
    }) {
        return prisma.server.findMany({
            where: {
                roles: {
                    some: { userId: data.userId }
                }
            }
        });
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
        userId: string;
        name: string
    }) {
        return prisma.server.update({
            where: {
                id: data.serverId,
                ownerId: data.userId,              
            },
            data: { name: data.name }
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
                user: true
            }
        });
        return roles.map(r => r.user);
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

    async banServer(data: {
        serverId: string;
        targetUserId: string
    }) {
        return prisma.server.update({
            where: { id: data.serverId },
            data: {
                bans: {
                    create: { 
                        userId: data.targetUserId 
                    },
                },
                roles: {
                    delete: {
                        userId_serverId: {
                            userId: data.targetUserId,
                            serverId: data.serverId
                        }
                    }
                }
            }
        });
    },

    async getServerChannels(data: {
        userId: string;
        serverId: string;
    }) {
        const server = await prisma.server.findUnique({
            where: { id: data.serverId },
            select: { channels: true }
        });

        return server?.channels ?? [];
    },

    async createServerChannel(data: {
        userId: string;
        serverId: string;
        name: string;
        type: ChannelType;
    }) {
        return prisma.server.update({
            where: { id: data.serverId },
            data: {
                channels: {
                    create: {
                        name: data.name,
                        type: data.type
                    }
                }
            }
        })
    },


   

}