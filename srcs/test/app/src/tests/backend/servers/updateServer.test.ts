import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";

describe('PATCH /api/servers/:serverId', () => {
    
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
                name: `servups${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token});
        }
    });

    test('200', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.updateServer({
                token: first_user.token,
                name: `updated`,
                serverId: server.id
            }));

            expect(status).toBe(200);
            expect(body).toHaveProperty("id");
            expect(body).toHaveProperty("name");
            expect(body.name).toMatch("updated");
        }
    });

    test('400 (no name)', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.updateServer({
                token: first_user.token,
                name: ``,
                serverId: server.id
            }));

            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    });

    test('400 (no server)', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.updateServer({
                token: first_user.token,
                name: `updated`,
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
            ({ status, body } = await serverService.updateServer({
                token: first_user.token + 2,
                name: `updated`,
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
            ({ status, body } = await serverService.updateServer({
                token: second_user.token,
                name: `updated`,
                serverId: server.id
            }));

            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
            expect(body.statusCode).toEqual(403);
        }
    })

    test('404', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.updateServer({
                token: first_user.token,
                name: `updated`,
                serverId: '5555'
            }));

            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
            expect(body.statusCode).toEqual(404);
        }
    });

    test('404', async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.updateServer({
                token: first_user.token,
                name: `updated`,
                serverId: '5555'
            }));

            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
            expect(body.statusCode).toEqual(404);
        }
    });
    

    test("409", async () => {
        const first_user = createdUsers[0];
        const server = createdServers[0];
        if (first_user && server) {
            ({ status, body } = await serverService.createServer({
                token: first_user.token,
                name: `server2`
            }));        
            createdServers.push({...body, token: first_user.token});
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body.name).toMatch("server2");

            ({ status, body } = await serverService.updateServer({
                token: first_user.token,
                serverId: body.id,
                name: server.name
            }));
            expect(status).toBe(409);
            expect(body).toHaveProperty('message');
            expect(body.message).toMatch("Server name already exists");
        }
    });

    afterEach(async () => {
        await serverService.cleanUp({ createdServers, createdChannels: [], createdUsers });        createdServers = [];
        createdServers = [];
        createdUsers = [];
    });
});
