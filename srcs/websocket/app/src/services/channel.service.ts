import { io } from "../server";

export type Channel = {
    id: string
}

export const channelService = {

    channelCreated(message: string) {
        const channel = JSON.parse(message);
        const users = new Set(channel.users);

        io.sockets.sockets.forEach(socket => {
            if (users.has(socket.user.id)) {
                socket.join(channel.id);
            }
        });
    }
}
