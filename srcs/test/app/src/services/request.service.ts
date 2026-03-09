import { userService, type User } from "./user.service.js";

const BASE_URL = 'http://localhost'

export type Request = {
    id: string;
    token: string
}

export const requestService = {

    async getRequests(data: {
        token: string
    }) {
        const response = await fetch(`${BASE_URL}/api/requests`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },

    async createRequest(data: {
        token: string;
        receiverId: string;
    }) {
        const response = await fetch(`${BASE_URL}/api/requests`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${data.token}`
            },
            body: JSON.stringify({
                receiverId: data.receiverId,
            })
        });

        return { status: response.status, body: await response.json() }
    },

    async getRequest(data: {
        token: string,
        requestId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/requests/${data.requestId}`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },

    async updateRequest(data: {
        token: string;
        requestId: string;
        status: string
    }) {
        const response = await fetch(`${BASE_URL}/api/requests/${data.requestId}`, {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${data.token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: data.status
            })           
        });       
        return { status: response.status, body: await response.json() }
    },

   
    async deleteRequest(data: {
        token: string;
        requestId: string;
    }) {
        const response = await fetch(`${BASE_URL}/api/requests/${data.requestId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${data.token}`,
            },
           
        });
        
        return { status: response.status, body: await response.json() }
    },

    async cleanUp(data: {
            createdUsers: User[],
            createdRequests: Request[]
        }) {
            for (const request of data.createdRequests) {
                if (request?.id)
                    await this.deleteRequest({ token: request.token, requestId: request.id });
            }
    
            // for (const channel of data.createdChannels) {
            //     if (channel?.id)
            //         await this.deleteChannel({ token: channel.token, channelId: channel.id });
            // }
    
            // for (const message of data.createdMessages) {
            //     if (message?.id)
            //         await messageService.deleteMessage({ token: message.token, messageId: message.id });
            // }
            
            for (const user of data.createdUsers) {
                if (user?.id)
                    await userService.deleteUser({ token: user.token });
            }
        }
    

   
}
