import { HttpError } from "../errors";
import { channelRepo } from "../repositories/channel.repo";
import { requestRepo } from "../repositories/request.repo";
import { serverRepo } from "../repositories/server.repo";
import { serverBanRepo } from "../repositories/serverBan.repo";
import { userRepo } from "../repositories/user.repo";
import { userBlockRepo } from "../repositories/userBlock.repo";
import { authService } from "./auth.service";
import { pub } from "../redis";

export const userService = {

    async createUser(data: {
        email: string;
        username: string;
        firstName: string;
        lastName: string;
        password: string;

    }) {
        const serviceToken = await authService.getServiceToken();
        if (serviceToken) {
            const payload = {
                username: data.username,
                email: data.email,
                firstName: data.firstName,
                lastName: data.lastName,
                enabled: true,
                credentials: [
                    {
                        type: "password",
                        value: data.password,
                        temporary: false
                    }
                ]
            }
            const res = await fetch("http://keycloak:8080/admin/realms/concord/users", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${serviceToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                const userId = res.headers.get("location")?.split("/").pop();
                if (userId) {
                    return userRepo.createUser({
                        userId: userId,
                        username: data.username,
                        email: data.email,
                    })
                }
            } else {
                const status = res.status;
                const res_body = await res.json();
                throw new HttpError(status, res_body.errorMessage);

            }
        }

        throw new Error("Error creating user");
    },

    async upsertUser(data: {
        id: string;
        email: string;
        username: string
    }) {
        return userRepo.upsertUser(data);
    },


    async getUser(data: {
        userId: string
    }) {
        return userRepo.getUser(data);
    },

    async updateUser(data: {
        userId: string;
        bio?: string;
        avatar?: string;
    }) {
        return userRepo.updateUser(data);
    },

    async deleteUser(data: {
        userId: string
    }) {
        const serviceToken = await authService.getServiceToken();
        if (serviceToken) {
            const res = await fetch(`http://keycloak:8080/admin/realms/concord/users/${data.userId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${serviceToken}`,
                },
            });
            if (res.ok)
                return userRepo.deleteUser(data);
        }
        throw new HttpError(500, "Internal server error");

    },

    async getUserFriends(data: {
        userId: string
    }) {
        return userRepo.getUserFriends(data);
    },

    async getUserFriend(data: {
        userId: string;
        targetUserId: string;
    }) {
        return userRepo.getUserFriend(data);
    },

    async updateUserFriend(data: {
        userId: string;
        targetUserId: string;
        status: string;
        requestId: string;
    }) {
        const { userId, targetUserId, status, requestId } = data;

        await requestRepo.deleteRequest({ requestId });

        if (status === "accept") {
            await userRepo.addUserFriend({ userId, targetUserId });
            await channelRepo.createChannel({
                userId: userId,
                type: "dm",
                friendId: targetUserId
            });
            pub.publish("friend:updated", JSON.stringify({ userId }));
            pub.publish("friend:updated", JSON.stringify({ userId: targetUserId }));
        }

        pub.publish("friend:requests", JSON.stringify({ userId: targetUserId }));
        return { statusCode: 200, message: "OK" };

    },


    async deleteUserFriend(data: {
        userId: string;
        targetUserId: string
    }) {

        await userRepo.deleteUserFriend(data);
        pub.publish("friend:updated", JSON.stringify({ userId: data.userId }));
        pub.publish("friend:updated", JSON.stringify({ userId: data.targetUserId }));
        return {
            statusCode: 200,
            message: "OK"
        };
    },

    async getUserServers(data: {
        userId: string;
    }) {
        return serverRepo.getUserServers(data);
    },

    async getUserChannels(data: {
        userId: string;
    }) {
        return channelRepo.getUserChannels(data);
    },


    async getUserRequestsSent(data: {
        userId: string;
    }) {
        return requestRepo.getUserRequestsSent(data);
    },

    async getUserRequestsReceived(data: {
        userId: string;
    }) {
        return requestRepo.getUserRequestsReceived(data);
    },

        
    async getUserServersBans(data: {
        userId: string;
    }) {
        return serverBanRepo.getUserServersBans(data);
    },

    async getUserBlocks(data: {
        userId: string;
    }) {
        return userBlockRepo.getUserBlocks(data);
    },


    async blockUser(data: {
        userId: string;
        targetUserId: string;
    }) {
       
        await userRepo.blockUser(data);
        const [request, reverse_request] = await Promise.all([
            requestRepo.getRequest({
                senderId: data.userId,
                receiverId: data.targetUserId
            }),
            requestRepo.getRequest({
                senderId: data.targetUserId,
                receiverId: data.userId
            }),
        ]);
        if (request)
            await requestRepo.deleteRequest({ requestId: request.id });
        if (reverse_request)
            await requestRepo.deleteRequest({ requestId: reverse_request.id });
        
        const friend = await userRepo.getUserFriend({
            userId: data.userId,
            targetUserId: data.targetUserId
        });
        if (friend) {
           await userRepo.deleteUserFriend({
                userId: data.userId,
                targetUserId: data.targetUserId
            });            
        }

        return { statusCode: 200, message: "User blocked" }

    },

    async unblockUser(data: {
        userId: string;
        targetUserId: string
    }) {

        await userBlockRepo.deleteBlock({
            userId: data.userId,
            blockedUserId: data.targetUserId
        });
        return { statusCode: 200, message: "User unblocked" }
    }
            
}
