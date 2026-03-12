
const BASE_URL = 'http://localhost'

export type Message = {
    id: string;
    token: string;
}


export const messageService = {

    async getMessages(data: {
        token: string
    }) {
        const response = await fetch(`${BASE_URL}/api/messages`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },

    async createMessage(data: {
        token: string;
        text: string;
        channelId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/messages`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${data.token}`
            },
            body: JSON.stringify({
                text: data.text,
                channelId: data.channelId
            })
        });

        return { status: response.status, body: await response.json() }
    },

    async getMessage(data: {
        token: string,
        messageId: string
    }) {
        const response = await fetch(`${BASE_URL}/api/messages/${data.messageId}`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${data.token}` }
        });
        return { status: response.status, body: await response.json() }
    },

    async deleteMessage(data: {
        token: string;
        messageId: string;
    }) {
        const response = await fetch(`${BASE_URL}/api/messages/${data.messageId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${data.token}`,
            },
           
        });
        
        return { status: response.status, body: await response.json() }
    },

   
}
