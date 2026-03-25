import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { channelService, type Channel } from "../../../services/channel.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import { userService, type User } from "../../../services/user.service.js";
import { messageService, type Message } from "../../../services/message.service.js";

describe('GET /api/messages/', () => {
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
            }
        }
    });

    test('200', async () => {
        const user = createdUsers[0];
        if (user) {
            ({ status, body } = await messageService.getMessages({
                token: user.token
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
        }

    });

    test('401', async () => {
        ({ status, body } = await messageService.getMessages({ token: '' }))
        expect(status).toBe(401);
        expect(body.message).toMatch("Unauthorized");
        expect(body.statusCode).toEqual(401);
    });

    afterEach(async () => {
        await channelService.cleanUp({ createdServers, createdChannels, createdMessages: [], createdUsers });
        createdServers = [];
        createdChannels = [];
        createdUsers = [];
    });

});
