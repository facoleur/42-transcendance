import { io } from "../server";

export const serverService = {

    serverCreated(_message: string) {},

    async serverJoined(message: string) {
        const { id: serverId, userId } = JSON.parse(message);
        await io.in(`user:${userId}`).socketsJoin(`server:${serverId}`);
        io.to(`server:${serverId}`).emit("member:joined", { serverId });
        io.to(`user:${userId}`).emit("server:added", { serverId });
    },

    async serverLeft(message: string) {
        const { serverId, userId } = JSON.parse(message);
        io.to(`server:${serverId}`).emit("member:left", { serverId });
        io.to(`user:${userId}`).emit("server:removed", { serverId });
        await io.in(`user:${userId}`).socketsLeave(`server:${serverId}`);
    },

    async serverBanned(message: string) {
        const { serverId } = JSON.parse(message);
        io.to(`server:${serverId}`).emit("member:banned", { serverId });
    }
}
