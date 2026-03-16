import { Server } from "socket.io";
import { createServer } from "http";
import { authService } from "./services/auth.service";
import { pub, sub } from "./services/redis.service";




const httpServer = createServer();

export const io = new Server(httpServer, {
    cors: {
        origin: "/",
        credentials: true,
    }
});

io.use(async (socket, next) => {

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
    const userId = socket.user.id;
    socket.join(`user:${userId}`);
   
    pub.publish("user:getChannels", JSON.stringify({ userId }));
    // console.log("rooms: ", io.sockets.adapter.rooms)

   
});



httpServer.listen(3001, () => {
    console.log('server running at http://localhost:3001')
});

