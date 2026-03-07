
import  prisma from "../prisma";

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
            include: {
                friends: true,
                friendof: true,
                requestsSent: true,
                requestsReceived: true,
            }
        });
    },

    async getUsers() {
        return await prisma.user.findMany();
    },

    async findById(data: {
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


    async addFriend(data: {
        userId: string;
        targetUserId: string
    }) {
        return prisma.user.update({
            where: { id: data.userId },
            data: {
                friends: {
                    connect: {
                        id: data.targetUserId
                    }
                }
            }            
        });
    },

    async removeFriend(data: {
        userId: string;
        targetUserId: string
    }) {
        return prisma.user.update({
            where: { id: data.userId },
            data: {
                friends: {
                    disconnect: {
                        id: data.targetUserId
                    }
                }
            }
        })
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

    async getUserServers(data: {
        userId: string
    }) {
        const roles =  await prisma.serverRole.findMany({
            where: { userId: data.userId },
            include: { server: true }
        });
        return roles.map(r => r.server);
    }


  
    
    // async addFriend(data: UserAddFriendInput) {

    //     try {
    //         const [user, friend] = await prisma.$transaction([
    //             prisma.user.update({
    //                 where: { id: data.userId },
    //                 data: {
    //                     friends: {
    //                         connect: { id: data.friendId }
    //                     }
    //                 }
    //             }),
    //             prisma.user.update({
    //                 where: { id: data.friendId },
    //                 data: {
    //                     friends: {
    //                         connect: { id: data.userId }
    //                     }
    //                 }
    //             })
    //         ]);
    //         return { ok: true, data: {user, friend }};
    //     } catch (err) {
    //         return { ok: false, error: { message: "Error" }};
    //     }
        
    // },

    // async get(data: UsersGetInput) {
    //     try {
    //         const users = await prisma.user.findMany({
    //             where: {
    //                 ...(data.userId && { id: data.userId }),
    //                 ...(data.email && { email: data.email }),
    //                 ...(data.username && { username: data.username })
    //             }
    //         });
    //         return { ok: true, data: users };
    //     } catch (err) {
    //         return { ok: false, error: { message: "Error" }};
    //     }
    // }
}