import { Socket } from "socket.io";
import { Channel } from "./channel.service";
import { io } from "../server";


export const userService = {

    handleUserChannels(message: string) {
        console.log(message);
        const { userId, channels } = JSON.parse(message);
       
        io.in(`user:${userId}`).socketsJoin(
            channels.map(ch => ch.id)
        );
        console.log(channels);
    }
}