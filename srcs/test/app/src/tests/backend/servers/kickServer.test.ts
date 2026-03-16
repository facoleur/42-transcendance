import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";


describe('DELETE /api/servers/:serverId/users/:targetUserId', () => {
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
            ({ status, body } = await serverService.kickServer({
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
            expect(body[0].id).toMatch(first_user.id);

            expect(status).toBe(200);
            ({ status, body } = await serverService.getServerUsers({
                token: second_user.token,
                serverId: server.id
            }));
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
        }
    });

    test('400 (bad target id)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.kickServer({
                token: first_user.token,
                serverId: server.id,
                targetUserId: ''
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    });

    test('400 (bad server id)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.kickServer({
                token: first_user.token,
                serverId: '',
                targetUserId: second_user.id
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    });

    test('400 (owner kicking self)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.kickServer({
                token: first_user.token,
                serverId: server.id,
                targetUserId: first_user.id
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    });


    test('401', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.kickServer({
                token: first_user.token,
                serverId: '',
                targetUserId: second_user.id
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    });

    test('403 (not owner)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.kickServer({
                token: second_user.token,
                serverId: server.id,
                targetUserId: first_user.id
            }));
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
            expect(body.statusCode).toEqual(403);
        }
    });

   
    test('403 (not in server at all)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const third_user = createdUsers[2];
        const server = createdServers[0];
        if (first_user && second_user && third_user && server) {
            ({ status, body } = await serverService.kickServer({
                token: third_user.token,
                serverId: server.id,
                targetUserId: second_user.id
            }));
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
            expect(body.statusCode).toEqual(403);
        }
    });

    test('404', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.kickServer({
                token: first_user.token,
                serverId: server.id + '404',
                targetUserId: second_user.id
            }));
            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
            expect(body.statusCode).toEqual(404);
        }
    });


    afterEach(async () => {
        await serverService.cleanUp({ createdServers, createdChannels: [], createdUsers });        createdServers = [];
        createdServers = [];
        createdUsers = [];
    });
});
