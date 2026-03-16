import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import { channelService, type Channel } from "../../../services/channel.service.js";

describe('DELETE /api/channels/:channelId', () => {

    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let createdChannels: Channel[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await serverService.createServer({ 
                token: first_user.token, 
                name: `servervdelete${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token});
            const server = createdServers[0];
            if (server) {
                ({ status, body } = await channelService.createChannel({ 
                    token: first_user.token, 
                    type: "text",
                    serverId: server.id,
                    name: `chan409${Date.now()}` ,
                }));
                createdChannels.push({...body, token: first_user.token});
            }
        }
    });

    test('200', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        const channel = createdChannels[0];

        if (first_user && server && channel) {
            ({ status, body } = await channelService.deleteChannel({ 
                token: first_user.token, 
                channelId: channel.id,
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body).toHaveProperty('serverId');
            expect(body).toHaveProperty('type');
            ({ status, body } = await channelService.getChannel({
                token: first_user.token,
                channelId: body.id
            }));
            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
        }
    });

    test('401', async () => {

        const first_user = createdUsers[0];
        const server = createdServers[0];
        const channel = createdChannels[0];

        if (first_user && server && channel) {
            ({ status, body } = await channelService.deleteChannel({ 
                token: '', 
                channelId: channel.id,
            }));
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
            ({ status, body } = await channelService.getChannel({
                token: first_user.token,
                channelId: channel.id
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body).toHaveProperty('serverId');
            expect(body).toHaveProperty('type');
        }

    });
    
    test('404', async () => {
       
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const channel = createdChannels[0];

        if (first_user && second_user && channel) {
            ({ status, body } = await channelService.deleteChannel({ 
                token: first_user.token, 
                channelId: channel.id + '1',
            }));
            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
        }
    });

    test('403', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const channel = createdChannels[0];

        if (first_user && second_user && channel) {
            ({ status, body } = await channelService.deleteChannel({ 
                token: second_user.token, 
                channelId: channel.id,
            }));
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
        }
    });

    test('400', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const channel = createdChannels[0];

        if (first_user && second_user && channel) {
            ({ status, body } = await channelService.deleteChannel({ 
                token: first_user.token, 
                channelId: '',
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
        }
    });

    afterEach(async () => {
        await channelService.cleanUp({ createdServers, createdChannels, createdMessages: [], createdUsers });
        createdServers = [];
        createdChannels = [];
        createdUsers = [];
        
    });

});