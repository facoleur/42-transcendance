import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { serverService, type Server } from "../../../services/server.service.js";
import { userService, type User } from "../../../services/user.service.js";

describe('POST /api/servers/:serverId/bans', () => {
    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 3; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            ({ status, body } = await serverService.createServer({
                token: first_user.token,
                name: `server${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token });
            const server = createdServers[0];
            if (server) {
                ({ status, body } = await serverService.joinServer({
                    token: second_user.token,
                    serverId: server.id
                }));
                ({ status, body } = await serverService.getServerUsers({
                    token: second_user.token,
                    serverId: server.id
                }));
                expect(status).toBe(200);
                expect(body).toBeInstanceOf(Array);
                expect(body.length).toEqual(2);
            }
        }
    });
    
    test('200', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.banServer({
                token: first_user.token,
                serverId: server.id,
                targetUserId: second_user.id
            }));
            expect(status).toBe(200);
            ({ status, body } = await serverService.getServerUsers({
                token: first_user.token,
                serverId: server.id
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(1);

            ({ status, body } = await serverService.joinServer({
                token: second_user.token,
                serverId: server.id
            }));
            expect(status).toBe(403);
            expect(body.message).toBe("Forbidden");
            expect(body.statusCode).toEqual(403);

        }
    });

    test('400 (invalid serverid)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.banServer({
                token: first_user.token,
                serverId: '',
                targetUserId: second_user.id
            }));
            expect(status).toBe(400);
            expect(body.message).toBe("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    });

    test('400 (invalid targetuserid)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.banServer({
                token: first_user.token,
                serverId: server.id,
                targetUserId: ''
            }));
            expect(status).toBe(400);
            expect(body.message).toBe("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    });

    test('400 (banning self)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.banServer({
                token: first_user.token,
                serverId: server.id,
                targetUserId: first_user.id
            }));
            expect(status).toBe(400);
            expect(body.message).toBe("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    });

    test('401', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.banServer({
                token: '401',
                serverId: server.id,
                targetUserId: second_user.id
            }));
            expect(status).toBe(401);
            expect(body.message).toBe("Unauthorized");
            expect(body.statusCode).toEqual(401);
        }
    });

    test('403', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.banServer({
                token: second_user.token,
                serverId: server.id,
                targetUserId: first_user.id
            }));
            expect(status).toBe(403);
            expect(body.message).toBe("Forbidden");
            expect(body.statusCode).toEqual(403);
        }
    });

    test('403 ( cannot get server if banned )', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.getServer({
                token: second_user.token,
                serverId: server.id,
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');

            ({ status, body } = await serverService.banServer({
                token: first_user.token,
                serverId: server.id,
                targetUserId: second_user.id
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');

            ({ status, body } = await serverService.getServer({
                token: second_user.token,
                serverId: server.id,
            }));
            expect(status).toBe(403);
            expect(body.message).toBe("Forbidden");
            expect(body.statusCode).toEqual(403);
        }
    });

    test('403 ( cannot join server if banned )', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.getServer({
                token: second_user.token,
                serverId: server.id,
            }));
            console.log("server before ban: ", body);
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');

            ({ status, body } = await serverService.banServer({
                token: first_user.token,
                serverId: server.id,
                targetUserId: second_user.id
            }));
            console.log("server banned: ", body);
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');

            ({ status, body } = await serverService.joinServer({
                token: second_user.token,
                serverId: server.id,
            }));
            console.log("server after ban: ", body);
            expect(status).toBe(403);
            expect(body.message).toBe("Forbidden");
            expect(body.statusCode).toEqual(403);
        }
    });

    test('404', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.banServer({
                token: first_user.token,
                serverId: server.id + '404',
                targetUserId: second_user.id
            }));
            expect(status).toBe(404);
            expect(body.message).toBe("Not found");
            expect(body.statusCode).toEqual(404);
        }
    });

    afterEach(async () => {
        await serverService.cleanUp({ createdServers, createdChannels: [], createdUsers });
        createdServers = [];
        createdUsers = [];
    });
});
