import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import type { Channel } from "../../../services/channel.service.js";

describe('POST /api/servers/:serverId/channels', () => {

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
                name: `servergch${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token });
        }
    });

    test('200', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.createServerChannel({
                token: first_user.token,
                serverId: server.id,
                name: "serverChannelName",
                type: "text"
            }));
            createdChannels.push({...body, token: first_user.token})
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body).toHaveProperty('serverId');
            expect(body).toHaveProperty('type');
            expect(body.name).toEqual("serverChannelName");
        }

    });

    test('400 (bad server id)', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.createServerChannel({
                token: first_user.token,
                serverId: '',
                name: "serverChannelName",
                type: "text"
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }

    });

    test('400 (bad server name)', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.createServerChannel({
                token: first_user.token,
                serverId: server.id,
                name: "",
                type: "text"
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }

    });

    test('400 (empty server type)', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.createServerChannel({
                token: first_user.token,
                serverId: server.id,
                name: `serverChannelName1${Date.now()}`,
                type: ""
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }

    });

    test('400 (wrong server type)', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.createServerChannel({
                token: first_user.token,
                serverId: server.id,
                name: `serverChannelName${Date.now()}`,
                type: "voicee"
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }

    });

     test('401', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.createServerChannel({
                token: first_user.token + '401',
                serverId: server.id,
                name: `serverChannelName${Date.now()}`,
                type: "voice"
            }));
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
            expect(body.statusCode).toEqual(401);
        }

    });

    test('403 (user not in server)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.createServerChannel({
                token: second_user.token,
                serverId: server.id,
                name: `serverChannelName${Date.now()}`,
                type: "voice"
            }));
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
            expect(body.statusCode).toEqual(403);
        }

    });

    test('403 (user not owner', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.joinServer({
                token: second_user.token,
                serverId: server.id,
            }));
            ({ status, body } = await serverService.createServerChannel({
                token: second_user.token,
                serverId: server.id,
                name: `serverChannelName${Date.now()}`,
                type: "voice"
            }));
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
            expect(body.statusCode).toEqual(403);
        }

    });

    test('403 (user not owner', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.joinServer({
                token: second_user.token,
                serverId: server.id,
            }));
            ({ status, body } = await serverService.createServerChannel({
                token: second_user.token,
                serverId: server.id,
                name: `serverChannelName${Date.now()}`,
                type: "voice"
            }));
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
            expect(body.statusCode).toEqual(403);
        }

    });

    test('404', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {

            ({ status, body } = await serverService.createServerChannel({
                token: first_user.token,
                serverId: server.id + "404",
                name: `serverChannelName${Date.now()}`,
                type: "voice"
            }));
            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
            expect(body.statusCode).toEqual(404);
        }

    });

    test('409', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.createServerChannel({
                token: first_user.token,
                serverId: server.id,
                name: `serv chan`,
                type: "voice"
            }));
            createdChannels.push({...body, token: first_user.token});
            ({ status, body } = await serverService.createServerChannel({
                token: first_user.token,
                serverId: server.id,
                name: `serv chan`,
                type: "voice"
            }));
            expect(status).toBe(409);
            expect(body.message).toMatch("Channel name already exists");
            expect(body.statusCode).toEqual(409);
        }

    });

    
    afterEach(async () => {
        await serverService.cleanUp({ createdServers, createdChannels, createdUsers });
        createdServers = [];
        createdUsers = [];
        createdChannels = [];
    });
})
