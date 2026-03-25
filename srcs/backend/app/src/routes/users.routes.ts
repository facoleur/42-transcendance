import { type FastifyInstance } from "fastify";
import { userHandler } from "../handlers/user.handler";
import { userSchema } from "../schemas/user.schema";

export async function userRoutes(app: FastifyInstance) {

    // app.get("/api/users", {
    //     preHandler: app.requireAuth,
    //     schema: userSchema.getUsers,
    //     handler: userHandler.getUsers
    // });

    app.post("/api/users", {
        schema: userSchema.createUser,
        handler: userHandler.createUser
    });

    app.get("/api/users/me", {
        preHandler: app.requireAuth,
        schema: userSchema.getUser,
        handler: userHandler.getUser
    });

    app.patch("/api/users/me", {
        preHandler: app.requireAuth,
        schema: userSchema.updateUser,
        handler: userHandler.updateUser
    });

    app.put("/api/users/me/avatar", {
        preHandler: app.requireAuth,
        schema: userSchema.uploadAvatar,
        handler: userHandler.uploadAvatar
    });

    app.delete("/api/users/me", {
        preHandler: app.requireAuth,
        schema: userSchema.deleteUser,
        handler: userHandler.deleteUser
    });

    app.get("/api/users/me/friends", {
        preHandler: app.requireAuth,
        schema: userSchema.getUserFriends,
        handler: userHandler.getUserFriends
    });

    app.get("/api/users/me/friends/:friendId", {
        preHandler: app.requireAuth,
        handler: userHandler.getUserFriendById
    });

    app.post("/api/users/me/friends", {
        preHandler: app.requireAuth,
        schema: userSchema.createUserFriend,
        handler: userHandler.createUserFriend,
    });

    app.patch("/api/users/me/friends", {
        preHandler: app.requireAuth,
        schema: userSchema.updateUserFriend,
        handler: userHandler.updateUserFriend
    })

    app.delete("/api/users/me/friends/:targetUserId", {
        preHandler: app.requireAuth,
        schema: userSchema.deleteUserFriend,
        handler: userHandler.deleteUserFriend
    });

    app.get("/api/users/me/servers", {
        preHandler: app.requireAuth,
        schema: userSchema.getUserServers,
        handler: userHandler.getUserServers
    });

    app.get("/api/users/me/channels", {
        preHandler: app.requireAuth,
        schema: userSchema.getUserChannels,
        handler: userHandler.getUserChannels,
    });

    app.get("/api/users/me/requestsSent", {
        preHandler: app.requireAuth,
        schema: userSchema.getUserRequestsSent,
        handler: userHandler.getUserRequestsSent,
    });

    app.get("/api/users/me/requestsReceived", {
        preHandler: app.requireAuth,
        schema: userSchema.getUserRequestsReceived,
        handler: userHandler.getUserRequestsReceived,
    });

    app.get("/api/users/me/serversBans", {
        preHandler: app.requireAuth,
        schema: userSchema.getUserServersBans,
        handler: userHandler.getUserServersBans,
    });

    app.get("/api/users/me/blocks", {
        preHandler: app.requireAuth,
        schema: userSchema.getUserBlocks,
        handler: userHandler.getUserBlocks,
    });

    app.post("/api/users/me/blocks", {
        preHandler: app.requireAuth,
        schema: userSchema.blockUser,
        handler: userHandler.blockUser,
    });

    app.delete("/api/users/me/blocks/:targetUserId", {
        preHandler: app.requireAuth,
        schema: userSchema.unblockUser,
        handler: userHandler.unblockUser,
    });

    // app.get("/api/users/me/serverRoles", {
    //     preHandler: app.requireAuth,
    //     schema: userSchema.getUserServerRoles,
    //     handler: userHandler.getUserServerRoles,
    // });

  


}