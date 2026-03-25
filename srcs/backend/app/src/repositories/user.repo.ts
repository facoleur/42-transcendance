
import { connect } from "node:http2";
import  prisma from "../prisma";
import { requestRepo } from "./request.repo";

export const userRepo = {

    async createUser(data: {
        userId: string;
        username: string;
        email: string
    }) {
        return prisma.user.create({
            data: {
                id: data.userId,
                username: data.username,
                email: data.email
            }
        })
    },

    async upsertUser(data: {
        id: string;
        username: string;
        email: string;
    }) {
        return prisma.user.upsert({
            where: { id: data.id },
            update: {},
            create: { id: data.id, username: data.username, email: data.email },
        });
    },

    async findUserbyUsername(data: {
        username: string
    }) {
        return prisma.user.findFirst({
            where: { username: data.username }
        });
    },

    async getUser(data: {
        userId: string
    }) {
        return prisma.user.findUnique({
            where: { id: data.userId }
        });
    },

    async updateUser(data: {
        userId: string;
        username?: string;
        bio?: string;
        avatar?: string
    }) {
        return prisma.user.update({
            where: { id: data.userId },
            data: {
                ...(data.bio && { bio: data.bio }),
                ...(data.avatar && { avatar: data.avatar }),
            }
        })
    },

    async deleteUser(data: {
        userId: string
    }) {
        return prisma.user.delete({
            where: { id: data.userId }
        });
    },

    async getFriends(data: {
        userId: string
    }) {
        return prisma.user.findUnique({
            where: { id: data.userId },
            select: { friends: true  }
        });
    },


    async addUserFriend(data: {
        userId: string;
        targetUserId: string
    }) {
        return prisma.$transaction([
            prisma.user.update({
                where: { id: data.userId },
                data: { friends: { connect: { id: data.targetUserId }}}
            }),
            prisma.user.update({
                where: { id: data.targetUserId },
                data: { friends: { connect: { id: data.userId }}}
            })
        ]);        
    },

    async getUserFriends(data: {
        userId: string
    }) {
        const user =  await prisma.user.findUnique({
            where: { id: data.userId },
            select: { friends: true }
        });
        return user?.friends ?? [];
    },

    async getUserFriend(data: {
        userId: string;
        targetUserId: string
    }) {
        return prisma.user.findUnique({
            where: { 
                id: data.userId,
                friends: { some: { id: data.targetUserId } }
            },
        });
    },



    async deleteUserFriend(data: {
        userId: string;
        targetUserId: string
    }) {
        const { userId, targetUserId } = data;

        return prisma.$transaction([
            prisma.user.update({
                where: { id: userId },
                data: { friends: { disconnect: { id: targetUserId } } }
            }),
            prisma.user.update({
                where: { id: targetUserId },
                data: { friends: { disconnect: { id: userId } } }
            })
        ]);
    },

 
    async blockUser(data: {
        userId: string;
        targetUserId: string
    }) {
        return prisma.user.update({
            where: { id: data.userId },
            data: {
                blocks: {
                    create: {
                        blockedUser: { 
                            connect: { id: data.targetUserId } 
                        }
                    }
                }
            }
        })
    },


}