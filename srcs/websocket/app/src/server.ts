import { Server } from "socket.io";
import { createServer } from "http";
import { authService } from "./services/auth.service";
import { RedisService } from './services/redis.service'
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

    const token = authService.getToken(socket.handshake);

    if (!token)
        return next(new Error("Unauthorized"));
    const user = await authService.isValidToken(token);
    if (!user)
        return next(new Error("Unauthorized"));

    console.log("io.use: ", user)

    // console.log("io.use: ", user)
    socket.user = user;
    next();
});



io.on("connection", async (socket) => {

    console.log("client connected: ", socket.user);

    for (const room of Object.values(rooms)) {
        if (room.users.has(socket.user.id)) {
            socket.join(room.id);
            console.log(`User ${socket.user.name} joined room ${room.id}`);
        }
    }
});



httpServer.listen(3001, () => {
    console.log('server running at http://localhost:3001')
});

