import { io } from "../server";


export const messageService = {

    messageCreated(message) {
        const msg = JSON.parse(message);
        console.log(msg);
        const room = msg.channelId;

        io.to(room).emit("message:created", msg);

    },
}
