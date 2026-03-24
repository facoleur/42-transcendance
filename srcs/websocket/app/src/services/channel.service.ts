import { io } from "../server";

export type Channel = {
    id: string
}

export const channelService = {

    channelCreated(message: string) {
        const channel = JSON.parse(message);

        if (channel.type === 'dm') {
            const users = new Set([channel.users[0], channel.users[1]]);
            // rooms[channel.id] = {
            //     id: channel.id,
            //     users: users,
            //     channels: new Set([channel.id])
            // }
            io.sockets.sockets.forEach(socket => {
                if (socket.user.id in users) {
                    console.log("found: ", socket.user);
                    socket.join(channel.id);
                }
            });
            // io.to(channel.id).emit("message:created")
        } else {
            // const channelId = channel.id;
            // const serverId = channel.serverId;
            // if (rooms[serverId])
            //     rooms[serverId].channels.add(channelId);
        }
        console.log(channel);
        console.log("rooms: ", )
    }
}
