import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { serverService, type Server } from "../../../services/server.service.js";
import { userService, type User } from "../../../services/user.service.js";

describe('GET /api/servers/:serverId/channels', () => {
    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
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
            ({ status, body } = await serverService.getServerChannels({
                token: first_user.token,
                serverId: server.id
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);

        }
    });


    test('400', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.getServerChannels({
                token: first_user.token + "400",
                serverId: ''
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
            ({ status, body } = await serverService.getServerChannels({
                token: first_user.token + "401",
                serverId: server.id
            }));
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
            expect(body.statusCode).toEqual(401);
        }
    });

    test('403', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.getServerChannels({
                token: second_user.token,
                serverId: server.id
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
            ({ status, body } = await serverService.getServerChannels({
                token: first_user.token,
                serverId: server.id + "404"
            }));
            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
            expect(body.statusCode).toEqual(404);
        }
    });


    afterEach(async () => {
        await serverService.cleanUp({ createdServers, createdChannels: [], createdUsers });
        createdServers = [];
        createdUsers = [];
    });
});