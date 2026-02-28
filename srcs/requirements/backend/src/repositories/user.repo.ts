
import { prisma } from "../prisma";
import { UserAddFriendInput, UsersGetInput, UserUpsertUserInput } from "../types/user";


export const userRepo = {

    async upsertUser(data: UserUpsertUserInput) {
        try {
            const user = await prisma.user.upsert({
                where: { id: data.userId },
                update: {},
                create: { id: data.userId, username: data.username, email: data.email },
                include: {
                    friends: true,
                    friendof: true,
                    requestsSent: true,
                    requestsReceived: true,
                }
            });
            return { ok: true, data: user }
        } catch (err) {
            return { ok: false, error: { message: err }}
        }
    },
    
    async addFriend(data: UserAddFriendInput) {

        try {
            const [user, friend] = await prisma.$transaction([
                prisma.user.update({
                    where: { id: data.userId },
                    data: {
                        friends: {
                            connect: { id: data.friendId }
                        }
                    }
                }),
                prisma.user.update({
                    where: { id: data.friendId },
                    data: {
                        friends: {
                            connect: { id: data.userId }
                        }
                    }
                })
            ]);
            return { ok: true, data: {user, friend }};
        } catch (err) {
            return { ok: false, error: { message: "Error" }};
        }
        
    },

    async get(data: UsersGetInput) {
        try {
            const users = await prisma.user.findMany({
                where: {
                    ...(data.userId && { id: data.userId }),
                    ...(data.email && { email: data.email }),
                    ...(data.username && { username: data.username })
                }
            });
            return { ok: true, data: users };
        } catch (err) {
            return { ok: false, error: { message: "Error" }};
        }
    }
}