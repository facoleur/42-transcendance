import { io, rooms } from "../server";


export const messageService = {

    messageCreated(message) {
        const msg = JSON.parse(message);
        for (const room of Object.values(rooms)) {
            if (room.channels.has(msg.channelId)) {
                
                io.to(room.id).emit("message:created", msg);
                console.log("emitted to: ", room.id);
            }
        }

        // console.log(msg);
    },
}