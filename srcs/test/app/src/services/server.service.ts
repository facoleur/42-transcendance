import { channelService, type Channel } from "./channel.service.js";
import { userService, type User } from "./user.service.js";

const BASE_URL = 'http://localhost'

export type Server = {
    id: string;
    name: string;
    token: string;
}

export const serverService = {

    async getServers(data: {
        token: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${data.token}`
            }
        });
        return { status: response.status, body: await response.json() }
    },

    async getServer(data: {
        token: string,
        serverId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${data.token}`
            }
        });
        return { status: response.status, body: await response.json() }
    },

    async createServer(data: {
        token: string;
        name: string;
    }) {
        const response = await fetch(`${BASE_URL}/api/servers`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${data.token}`
            },
            body: JSON.stringify({
                name: data.name
            })
        });

        return { status: response.status, body: await response.json() }
    },

    async updateServer(data: {
        token: string;
        serverId: string;
        name: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}`, {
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

    async deleteServer(data: {
        token: string;
        serverId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${data.token}`
            }           
        });

        return { status: response.status, body: await response.json() }
    },

    async getServerUsers(data: {
        token: string;
        serverId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}/users`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${data.token}`
            }
        });

        return { status: response.status, body: await response.json() }
    },

    async joinServer(data: {
        token: string;
        serverId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}/users`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${data.token}`
            }

        });
        return { status: response.status, body: await response.json() }
    },

    async leaveServer(data: {
        token: string;
        serverId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}/users/me`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${data.token}`
            }
        });

        return { status: response.status, body: await response.json() }
    },

    async kickServer(data: {
        token: string;
        serverId: string;
        targetUserId: string;
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}/users/${data.targetUserId}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },

    async banServer(data: {
        token: string;
        serverId: string;
        targetUserId: string;
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}/bans`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${data.token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                targetUserId: data.targetUserId
            })
        });

        return { status: response.status, body: await response.json() }
    },

    async getServerBans(data: {
        token: string;
        serverId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}/bans`, {
            method: "GET",
            headers: {  "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },


    async getServerChannels(data: {
        token: string;
        serverId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}/channels`, {
            method: "GET",
            headers: {  "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },

    async createServerChannel(data: {
        token: string;
        serverId: string;
        name: string;
        type: string
    }) {
        const response = await fetch(`${BASE_URL}/api/servers/${data.serverId}/channels`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${data.token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: data.name,
                type: data.type
            })
        });
        return { status: response.status, body: await response.json() }
    },

    async cleanUp(data: {
        createdServers: Server[],
        createdUsers: User[],
        createdChannels: Channel[]
    }) {
        for (const server of data.createdServers) {
            if (server?.id)
                await serverService.deleteServer({ token: server.token, serverId: server.id });
        }
        
        for (const channel of data.createdChannels) {
            if (channel?.id)
                await channelService.deleteChannel({ token: channel.token, channelId: channel.id });
        }

        for (const user of data.createdUsers) {
            if (user?.id)
                await userService.deleteUser({ token: user.token });
        }
    }
}
