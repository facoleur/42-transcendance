// import { rooms } from "../server";



export const serverService = {

    serverCreated(message: string) {
        const server = JSON.parse(message);
        console.log(server);
        // if (!rooms[server.id]) {
        //     rooms[server.id] = {
        //         id: server.id,
        //         users: new Set([server.userId]),
        //         channels: new Set()
        //     }
        // }
        // console.log("room: ", rooms);  
    },

    serverJoined(message: string) {
        const server = JSON.parse(message);
        console.log(server);
        // if (rooms[server.id]) {
        //     rooms[server.id].users.add(server.userId);
        // }
        // console.log("room: ", rooms);
    }
}
