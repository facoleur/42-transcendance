import { Server, Socket } from "socket.io";
import { createServer } from "http";

import { authService } from "./auth.service";
import { RedisService } from './redis.service'
import { Room } from "./types/room.type";


const redisService = new RedisService();
redisService.register();

export let rooms: Record<string, Room> = {};


const httpServer = createServer();
export const io = new Server(httpServer, {
    cors: {
        origin: "/",
        credentials: true,
    }
});


io.use(async (socket, next) => {

    const token = authService.getToken(socket.handshake.headers.cookie);

    if (!token)
        return next(new Error("Unauthorized"));

    const user = await authService.isValidToken(token);
    if (!user)
        return next(new Error("Unauthorized"));

    console.log("io.use: ", user)
    socket.user = user;
    next();
});



io.on("connection", async (socket) => {

    Object.values(rooms).forEach(room => {
        if (room.users.includes(socket.user.id)) {
            socket.join(room.id);
            console.log(`socket ${socket.user.id} joined room ${room.id}`)
        }
    });

    socket.on("server:join", (payload: { serverId: string }) => {
        socket.join(`server:${payload.serverId}`);
    });

    socket.on("server:leave", (payload: { serverId: string }) => {
        socket.leave(`server:${payload.serverId}`);
    });

    socket.on("voice:join", (payload: { channelId: string; serverId: string; peerId: string }) => {
        socket.join(payload.channelId);
        socket.to(payload.channelId).to(`server:${payload.serverId}`).emit("voice:join", payload);
    });

    socket.on("voice:leave", (payload: { channelId: string; serverId: string; peerId: string }) => {
        socket.to(payload.channelId).to(`server:${payload.serverId}`).emit("voice:leave", payload);
        socket.leave(payload.channelId);
    });

});



httpServer.listen(3001, () => {
    console.log('server running at http://localhost:3001')
});

