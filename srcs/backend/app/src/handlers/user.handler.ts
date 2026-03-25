import { type FastifyRequest } from "fastify";
import { userService } from "../services/user.service";
import { HttpError } from "../errors";
import { userRepo } from "../repositories/user.repo";
import { requestRepo } from "../repositories/request.repo";
import { userBlockRepo } from "../repositories/userBlock.repo";
import { pub } from "../redis";


export const userHandler = {

    async createUser(
        req: FastifyRequest<{
            Body: {
                username: string;
                email: string;
                password: string;
                firstName: string;
                lastName: string;
            }
        }>
    ) {
        return userService.createUser({
            username: req.body.username,
            email: req.body.email,
            password: req.body.password,
            firstName: req.body.firstName,
            lastName: req.body.lastName,
        });
    },

    async getUser(
        req: FastifyRequest
    ) {
        return userService.getUser({
            userId: req.user!.id
        });
    },

    async updateUser(
        req: FastifyRequest<{ 
            Body: { 
                bio: string;
                avatar: string;
            } 
        }>
    ) {
        return userService.updateUser({
            userId: req.user!.id,
            bio: req.body.bio,
            avatar: req.body.avatar,
        });
    },

    async deleteUser(
        req: FastifyRequest
    ) {
        return userService.deleteUser({ userId: req.user!.id });        
    },

    async getUserFriends(
        req: FastifyRequest
    ) {
        return userService.getUserFriends({ userId: req.user!.id });
    },

    async getUserFriendById(
        req: FastifyRequest<{ Params: { friendId: string } }>
    ) {
        const friendship = await userService.getUserFriend({
            userId: req.user!.id,
            targetUserId: req.params.friendId
        });
        if (!friendship)
            throw new HttpError(404, "Not found");
        return userService.getUser({ userId: req.params.friendId });
    },

    async createUserFriend(
        req: FastifyRequest<{ Body: { targetUsername: string } }>
    ) {        
        const { targetUsername } = req.body;
        const userId = req.user!.id;
        const targetUser = await userRepo.findUserbyUsername({ username: targetUsername });
        if (!targetUser)
            throw new HttpError(404, "Not found");
        if (userId === targetUser.id)
            throw new HttpError(400, "Bad request");
        const [block1, block2] = await Promise.all([
            userBlockRepo.getBlock({ userId, blockedUserId: targetUser.id }),
            userBlockRepo.getBlock({ userId: targetUser.id, blockedUserId: userId })
        ]);
        if (block1 || block2)
            throw new HttpError(403, "Forbidden");

        const [reverseRequest, existingRequest] = await Promise.all([
            requestRepo.getRequest({ senderId: targetUser.id, receiverId: userId }),
            requestRepo.getRequest({ senderId: userId, receiverId: targetUser.id })
        ]);
        if (reverseRequest) {
            await userService.updateUserFriend({
                userId,
                targetUserId: targetUser.id, 
                status: "accept",
                requestId: reverseRequest.id
            });
            return { statusCode: 200, message: "OK" };
        } else if (existingRequest) {
            throw new HttpError(400, "Bad request");
        } else {
            await requestRepo.createRequest({
                userId,
                receiverId: targetUser.id
            });
            pub.publish("friend:requests", JSON.stringify({ userId: targetUser.id }));
            return { statusCode: 200, message: "Request sent" };
        }
    },

    async updateUserFriend(
        req: FastifyRequest<{ Body: { targetUserId: string, status: string } }>
    ) {
        const { targetUserId, status } = req.body;
        const userId = req.user!.id;
        const targetUser = await userService.getUser({ userId: targetUserId });
        if (!targetUser)
            throw new HttpError(404, "Not found");

        let request;
        if (status === "accept" || status === "reject") {
            request = await requestRepo.getRequest({
                senderId: targetUserId,
                receiverId: userId
            });
        } else if (status === "cancel") {
            request = await requestRepo.getRequest({
                senderId: userId,
                receiverId: targetUserId
            });
        } else {
            throw new HttpError(400, "Bad request");
        } 
        if (!request)
            throw new HttpError(400, "Bad request");

        return userService.updateUserFriend({
            userId,
            targetUserId,
            status,
            requestId: request.id
        });
    },

    async deleteUserFriend(
        req: FastifyRequest<{ Params: { targetUserId: string } }>
    ) {
        const { targetUserId } = req.params;
        if (!targetUserId || targetUserId === req.user!.id)
            throw new HttpError(400, "Bad Request");
        const friend = await userRepo.getUser({ userId: targetUserId });
        if (!friend)
            throw new HttpError(404, "Not found");
        
        return userService.deleteUserFriend({
            userId: req.user!.id,
            targetUserId: friend.id
        });
    },


    async getUserServers(
        req: FastifyRequest
    ) {
        return userService.getUserServers({
            userId: req.user!.id,
        });
    },

    async getUserChannels(
        req: FastifyRequest
    ) {
        return userService.getUserChannels({
            userId: req.user!.id,
        });
    },    

    async getUserRequestsSent(
        req: FastifyRequest
    ) {
        return userService.getUserRequestsSent({
            userId: req.user!.id,
        });
    },


    async getUserRequestsReceived(
        req: FastifyRequest
    ) {
        return userService.getUserRequestsReceived({
            userId: req.user!.id,
        });
    },

    async getUserServersBans(
        req: FastifyRequest
    ) {
        return userService.getUserServersBans({
            userId: req.user!.id,
        });
    },

    async getUserBlocks(
        req: FastifyRequest
    ) {
        return userService.getUserBlocks({
            userId: req.user!.id,
        });
    },

    async blockUser(
        req: FastifyRequest<{ Body: { targetUserId: string } }>
    ) {
        const { targetUserId } = req.body;
        const userId = req.user!.id;
        const targetUser = await userRepo.getUser({ userId: targetUserId });
        if (!targetUser)
            throw new HttpError(404, "Not found");
        if (userId === targetUserId)
            throw new HttpError(400, "Bad request");
        const blockedUser = await userBlockRepo.getBlock({
            userId: userId,
            blockedUserId: targetUserId,
        })
        if (blockedUser)
            throw new HttpError(400, "Bad request");
        
        return userService.blockUser({
            userId: req.user!.id,
            targetUserId: req.body.targetUserId
        });
        
        
    },

    async unblockUser(
        req: FastifyRequest<{ Body: { targetUserId: string } }>
    ) {
        const { targetUserId } = req.body;
        const userId = req.user!.id;
        const targetUser = await userRepo.getUser({ userId: targetUserId });
        if (!targetUser)
            throw new HttpError(404, "Not found");
        if (userId === targetUserId)
            throw new HttpError(400, "Bad request");
        const blockedUser = await userBlockRepo.getBlock({
            userId: userId,
            blockedUserId: targetUserId,
        });
        if (!blockedUser)
            throw new HttpError(400, "Bad request");

        return userService.unblockUser({
            userId: req.user!.id,
            targetUserId: req.body.targetUserId
        });
       
    },



}