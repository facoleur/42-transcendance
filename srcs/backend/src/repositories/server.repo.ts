
import { Prisma } from "../generated/prisma/client";
import { prisma } from "../prisma";
import { ServerCreateInput, ServersGetInput, ServerJoinInput } from "../types/server";

export const serverRepo = {
    
    async create(data: ServerCreateInput) {
        try {
            const server = await prisma.server.create({
                data: {
                    name: data.name,
                    users: {
                        connect: { id: data.userId }
                    },
                    roles: {
                        create: {
                            userId: data.userId,
                            role: "owner"
                        }
                    }
                },
                include: {
                    channels: true,
                    users: true,
                    roles: true
                }
            });
            return { ok: true, data: server};
        } catch (err) {
            let error = { message: "Error creating server" }
            if (err instanceof Prisma.PrismaClientKnownRequestError) {
                if (err.code === "P2002")
                    error = { message: "Error server name exists "};
            }
            return { ok: false, error: error }
        }
    },

    async get(data: ServersGetInput) {

        try {
            const servers = await prisma.server.findMany({
                where: {
                    ...(data.serverId && { id: data.serverId }),
                    ...(data.serverName && { name: data.serverName }),
                    ...(data.userId && { 
                        users: {
                            some: { id: data.userId }
                        }
                    })
                }                
            });
            return { ok: true, data: servers };
        } catch (err) {
            return { ok: false, error: { message: "Error" } };
        }        
    },

    async join(data: ServerJoinInput) {

        try {
            const server = await prisma.server.update({
                where: { id: data.serverId },
                data: {
                    users: {
                        connect: { id: data.userId }
                    }
                },
                include: {
                    users: true,
                    channels: true
                }
            });
            return { ok: true, data: server }
        } catch (err) {
            return { ok: false, error: "Failed to join server" }
        }
    }
}