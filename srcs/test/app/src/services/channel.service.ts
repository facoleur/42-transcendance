import { messageService } from "./message.service.js";
import { serverService } from "./server.service.js";
import { userService } from "./user.service.js";

const BASE_URL = 'http://localhost'

export type Channel = {
    id: string;
    name: string;
    token: string;
}

export const channelService = {

    async getChannels(data: {
        token: string 
    }) {
        const response = await fetch(`${BASE_URL}/api/channels`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },

    async createChannel(data: {
        token: string;
        name?: string | null;
        type: string;
        serverId?: string | null;
        friendId?: string | null;
    }) {
        const response = await fetch(`${BASE_URL}/api/channels`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${data.token}`
            },
            body: JSON.stringify({
                name: data.name,
                type: data.type,
                serverId: data.serverId
            })
        });

        return { status: response.status, body: await response.json() }
    },

    async getChannel(data: {
        token: string,
        channelId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/channels/${data.channelId}`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },

    async updateChannel(data: {
        token: string;
        channelId: string;
        name: string
    }) {
        const response = await fetch(`${BASE_URL}/api/channels/${data.channelId}`, {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${data.token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: data.name
            })
        });

        return { status: response.status, body: await response.json() }
    },

    async deleteChannel(data: {
        token: string;
        channelId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/channels/${data.channelId}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${data.token}` }           
        });

        return { status: response.status, body: await response.json() }
    },

    async getChannelMessages(data: {
        token: string;
        channelId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/channels/${data.channelId}/messages`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${data.token}` }
        });

        return { status: response.status, body: await response.json() }
    },

    async createChannelMessage(data: {
        token: string;
        channelId: string;
        text: string
    }) {
        const response = await fetch(`${BASE_URL}/api/channels/${data.channelId}/messages`, {
            method: "POST",
            headers: { 
                "Authorization": `Bearer ${data.token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: data.text,
                channelId: data.channelId
            })
        });
        return { status: response.status, body: await response.json() }
    },

   
    async getChannelUsers(data: {
        token: string;
        channelId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/channels/${data.channelId}/users`, {
            method: "GET",
            headers: {  "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },

    async cleanUp(data: {
        createdServers: { id: string; name: string, token: string }[],
        createdChannels: { id: string; name: string, token: string }[],
        createdMessages: { id: string; token: string}[],
        createdUsers: { id: string; token: string }[]
    }) {
        for (const server of data.createdServers) {
            if (server?.id)
                await serverService.deleteServer({ token: server.token, serverId: server.id });
        }

        for (const channel of data.createdChannels) {
            if (channel?.id)
                await this.deleteChannel({ token: channel.token, channelId: channel.id });
        }

        for (const message of data.createdMessages) {
            if (message?.id)
                await messageService.deleteMessage({ token: message.token, messageId: message.id });
        }
        
        for (const user of data.createdUsers) {
            if (user?.id)
                await userService.deleteUser({ token: user.token });
        }
    }

}
