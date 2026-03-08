import { io, rooms } from "../server";


export const requestHandler = {

    onRequestCreate(message: string) {
        const msg = JSON.parse(message);

        // const channelId = msg.channelId;
        
        console.log("[onRequestCreate]: ", msg);
        // io.to(channelId).emit("request-create", msg);
        
    }
}
