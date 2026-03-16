import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { channelService, type Channel } from "../../../services/channel.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import { userService, type User } from "../../../services/user.service.js";
import { messageService, type Message } from "../../../services/message.service.js";

describe('DELETE /api/messages/:messageId', () => {
    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let createdChannels: Channel[] = [];
    let createdMessages: Message[] = [];
    let status: number, body: any, token: string;


    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await serverService.createServer({ 
                token: first_user.token, 
                name: `server${Date.now()}` 
            }));
            createdServers.push({...body, token: first_user.token});
            const server = createdServers[0];
            if (server) {
                for (let i = 0; i < 1; i++) {
                    ({ status, body } = await channelService.createChannel({ 
                        token: first_user.token, 
                        type: "text",
                        serverId: server.id,
                        name: `chan${Date.now()}` ,
                    }));
                    createdChannels.push({...body, token: first_user.token});
                }
                const channel = createdChannels[0];
                if (channel) {
                    ({ status, body } = await messageService.createMessage({
                        token: first_user.token,
                        text: "hello hey",
                        channelId: channel.id
                    }));
                    createdMessages.push({...body, token: first_user.token})
                }
            }
        }
    });

    test('200', async () => {
        const user = createdUsers[0];
        const channel = createdChannels[0];
        const message = createdMessages[0];
        if (user && channel && message) {
            ({ status, body } = await messageService.deleteMessage({
                token: user.token,
                messageId: message.id
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty("id");
            expect(body).toHaveProperty("text");
            expect(body).toHaveProperty("userId");
            expect(body).toHaveProperty("channelId");
            expect(body).toHaveProperty("createdAt");
        }

    });

    test('400', async () => {
        const user = createdUsers[0];
        const channel = createdChannels[0];
        if (user && channel) {
            ({ status, body } = await messageService.deleteMessage({
                token: user.token,
                messageId: ''
            }));
            createdMessages.push({...body, token: user.token});
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }

    });

    test('401', async () => {
        const channel = createdChannels[0];
        const message = createdMessages[0];
        if (channel && message) {
            ({ status, body } = await messageService.deleteMessage({ 
                token: '',
                messageId: message.id
            }));
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
            expect(body.statusCode).toEqual(401);
        }
    });

    test('403', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const channel = createdChannels[0];
        const message = createdMessages[0];
        if (first_user && second_user && channel && message) {
            ({ status, body } = await messageService.deleteMessage({ 
                token: second_user.token,
                messageId: message.id
            }));
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
            expect(body.statusCode).toEqual(403);
        }
    });

    test('404', async () => {
        const first_user = createdUsers[0];
        const channel = createdChannels[0];
        if (first_user && channel) {
            ({ status, body } = await messageService.deleteMessage({ 
                token: first_user.token,
                messageId: '98888'
            }));
            createdMessages.push({...body, token: first_user.token});
            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
            expect(body.statusCode).toEqual(404);
        }
    });
    


    afterEach(async () => {
        await channelService.cleanUp({ createdServers, createdChannels, createdMessages, createdUsers });
        createdServers = [];
        createdChannels = [];
        createdMessages = [];
        createdUsers = [];
    });

});
