import { type FastifyInstance } from "fastify";
import { userHandler } from "../handlers/user.handler";
import { userSchema } from "../schemas/user.schema";
import { userService } from "../services/user.service";


export async function userRoutes(app: FastifyInstance) {

    app.get("/api/users", {
        preHandler: app.requireAuth,
        schema: userSchema.getUsers,
        handler: userHandler.getUsers
    });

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

    app.delete("/api/users/me", {
        preHandler: app.requireAuth,
        schema: userSchema.deleteUser,
        handler: userHandler.deleteUser
    });

    // app.delete("/api/users/:id", {
    //     preHandler: app.requireAuth,
    //     schema: userSchema.deleteUser,
    //     handler: userHandler.deleteUser,
    // });

    /// get user friends
    app.get("/api/users/me/friends", {
        preHandler: app.requireAuth,
        schema: userSchema.getUserFriends,
        handler: userHandler.getUserFriends
    });


    /// delete a user friend
    app.delete("/api/users/me/friends/:friendId", {
        preHandler: app.requireAuth,
        schema: userSchema.deleteUserFriend,
        handler: userHandler.deleteUserFriend
    });

    /// get user servers
    app.get("/api/users/me/servers", {
        preHandler: app.requireAuth,
        schema: userSchema.getUserServers,
        handler: userHandler.getUserServers
    });

}