import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import { channelService, type Channel } from "../../../services/channel.service.js";


describe('POST /api/channels', () => {
    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let createdChannels: Channel[] = [];
    let status, body, token: string

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await serverService.createServer({
                token: first_user.token,
                name: "serverchannel"
            }));
            createdServers.push({...body, token: first_user.token});
        }
    });

    test('200 (text channel)', async () => {
        const server = createdServers[0];
        const first_user = createdUsers[0];
        if (server && first_user) {
            ({ status, body } = await channelService.createChannel({
                token: first_user.token,
                serverId: server.id,
                name: "serverchannelname",
                type: "text"
            }));
            createdChannels.push({...body, token: first_user.token});
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body).toHaveProperty('serverId');
            expect(body).toHaveProperty('type');
        }
    });

    test.todo('200 (voice channel)');

    test('400 (no name: Bad Request)', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await channelService.createChannel({
                token: first_user.token,
                name: "",
                serverId: server.id,
                type: "text"
            }));
            createdChannels.push({...body, token: first_user.token});
            expect(status).toBe(400);
            expect(body.statusCode).toBe(400);
            expect(body.message).toMatch("Bad request");
        }
    });

    test('400 (no type: Bad Request)', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await channelService.createChannel({
                token: first_user.token,
                name: "",
                serverId: server.id,
                type: ""
            }));
            createdChannels.push({...body, token: first_user.token});
            expect(status).toBe(400);
            expect(body.statusCode).toBe(400);
            expect(body.message).toMatch("Bad request");
        }

    });

    test('400 (no serverId: Bad Request)', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await channelService.createChannel({
                token: first_user.token,
                name: "",
                type: "voice"
            }));
            createdChannels.push({...body, token: first_user.token});
            expect(status).toBe(400);
            expect(body.statusCode).toBe(400);
            expect(body.message).toMatch("Bad request");
        }

    });

    test('401', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await channelService.createChannel({
                token: '',
                name: "chan",
                type: "voice",
                serverId: server.id
            }));
            createdChannels.push({...body, token: first_user.token});
            expect(status).toBe(401);
            expect(body.statusCode).toBe(401);
            expect(body.message).toMatch("Unauthorized");
        }
    });

    test('403', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            const server = createdServers[0];
            if (server) {
                ({ status, body } = await channelService.createChannel({
                    token: second_user.token,
                    name: "chan",
                    serverId: server.id,
                    type: "voice"
                }));
                createdChannels.push({...body, token});
                expect(status).toBe(403);
                expect(body.statusCode).toBe(403);
                expect(body.message).toMatch("Forbidden");
            }
        }
    });

    test('409', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await channelService.createChannel({
                token: first_user.token,
                name: "chan",
                serverId: server.id,
                type: "voice"
            }));
            createdChannels.push({...body, token: first_user.token});
            expect(status).toBe(200);
            ({ status, body } = await channelService.createChannel({
                token: first_user.token,
                name: "chan",
                serverId: server.id,
                type: "voice"
            }));
            createdChannels.push({...body, token: first_user.token});                
            
            expect(status).toBe(409);
            expect(body.statusCode).toBe(409);
            expect(body.message).toMatch("Channel name already exists");
        }
    });


    afterEach(async () => {
        await channelService.cleanUp({ createdServers, createdChannels, createdMessages: [], createdUsers });
        createdServers = [];
        createdChannels = [];
        createdUsers = [];
    });

});
