import { websocketEventsEmittedTotal } from "../metrics";
import { io, rooms } from "../server";


export const messageHandler = {


    onMessageCreate(channel: string, message: string) {

        console.log("rooms: ", rooms);
        const msg = JSON.parse(message);

        const channelId = msg.channelId;
        
        console.log("[onMessageNew]: ", msg);
        websocketEventsEmittedTotal.inc({ event: channel });
        io.to(channelId).emit(channel, msg);
        
    }
}
