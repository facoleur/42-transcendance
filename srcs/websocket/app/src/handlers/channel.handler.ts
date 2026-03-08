import { websocketEventsEmittedTotal } from "../metrics";
import { io, rooms } from "../server";


export const channelHandler = {

    onChannelCreate(channel: string, message: string) {
        const m = JSON.parse(message);
        const { users, id } = m; 
        console.log("[onChannelNew]: Rooms: ", rooms);
        rooms[id] = {
            id: id,
            users: users.map(user => user.id)
        }
        console.log("[onChannelNew]: Message: ", m);
        console.log("[onChannelNew]: Rooms: ", rooms);
        console.log("[onChannelNew]: Room: ", rooms[id]);

        io.sockets.sockets.forEach(socket => {
            if ((rooms[id].users).includes(socket.user.id)) {
                socket.join(id);                
            }
        });
        websocketEventsEmittedTotal.inc({ event: "channel-new" });
        io.to(id).emit("channel-new", m);
        
    }
}
