import { type FastifyRequest } from "fastify";
import { userService } from "../services/user.service";
import { HttpError } from "../errors";
import { userRepo } from "../repositories/user.repo";


export const userHandler = {


    async getUsers(req: FastifyRequest) {
        if (req.user) {
            const users = await userService.getUsers();
            console.log("userss: ", users);
            return users;
        }
    },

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
        if (req.user) {
            return userService.getUser({
                userId: req.user.id
            });
        }
    },

    async updateUser(
        req: FastifyRequest<{ 
            Body: { 
                bio: string;
                avatar: string;
            } 
        }>
    ) {
        if (req.user) {
            return userService.updateUser({
                userId: req.user.id,
                bio: req.body.bio,
                avatar: req.body.avatar,
            });
        }
    },

    async deleteUser(
        req: FastifyRequest
    ) {
        return userService.deleteUser({
            userId: req.user!.id
        });
        
    },

    async getUserFriends(
        req: FastifyRequest
    ) {
        return userService.getUserFriends({
            userId: req.user!.id
        });
    },


    async deleteUserFriend(
        req: FastifyRequest<{
            Body: {
                targetUserId: string
            }
        }>
    ) {
        const { targetUserId } = req.body;
        if (!targetUserId || targetUserId === req.user!.id)
            throw new HttpError(400, "Bad Request");
        const friend = await userRepo.findById({ userId: targetUserId });
        if (!friend)
            throw new HttpError(404, "Not found");
        
        return userService.deleteUserFriend({
            userId: req.user!.id,
            targetUserId: req.body.targetUserId
        });
    },


     async getUserServers(
        req: FastifyRequest
    ) {
        if (req.user) {
            return userService.getUserServers({
                userId: req.user.id,
            });
        }
    },

    

}