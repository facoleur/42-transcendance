import { rooms } from "../server";


export const channelService = {

    channelCreated(message) {
        const channel = JSON.parse(message);

        const channelId = channel.id;
        const serverId = channel.serverId;
        
        if (rooms[serverId])
            rooms[serverId].channels.add(channelId);
        // console.log(rooms);
        // console.log(channel);
    }
}