import prisma from "../prisma"


export const userBlockRepo = {

    async getUserBlocks(data: {
        userId: string
    }) {
        const blocks = await prisma.userBlock.findMany({
            where: { userId: data.userId },
            include: {
                blockedUser: {
                    select: { id: true, username: true, avatar: true, bio: true }
                }
            }
        });
        return blocks.map(b => b.blockedUser);
    },

    async getBlock(data: {
        userId: string;
        blockedUserId: string
    }) {
        return prisma.userBlock.findUnique({
            where: {
                userId_blockedUserId: {
                    userId: data.userId,
                    blockedUserId: data.blockedUserId
                }
            }
        });
    },

    async deleteBlock(data: {
        userId: string;
        blockedUserId: string

    }) {
        return prisma.userBlock.delete({
            where: {
                userId_blockedUserId: {
                    userId: data.userId,
                    blockedUserId: data.blockedUserId
                }
            }
        });
    },
}