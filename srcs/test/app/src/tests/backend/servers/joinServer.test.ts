import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";


describe("POST /api/servers/:serverId/users", () => {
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
                name: `server${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token });
        }
    });

    test('200', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];

        if (first_user && second_user && server) {
            ({ status, body } = await serverService.getServerUsers({ 
                token: first_user.token, 
                serverId: server.id
            }));
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(1);
            ({ status, body } = await serverService.joinServer({ 
                token: second_user.token, 
                serverId: server.id 
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            ({ status, body } = await serverService.getServerUsers({ 
                token: second_user.token, 
                serverId: server.id
            }));
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(2);
            ({ status, body } = await serverService.getServerUsers({ 
                token: first_user.token, 
                serverId: server.id
            }));
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(2);
        }       
    });

    test('400 (no server Id)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];

        if (first_user && second_user && server) {
            ({ status, body } = await serverService.joinServer({ 
                token: second_user.token, 
                serverId: '' 
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    });

    test('400 (user already in)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];

        if (first_user && second_user && server) {
            ({ status, body } = await serverService.joinServer({ 
                token: first_user.token, 
                serverId: server.id 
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
            ({ status, body } = await serverService.joinServer({ 
                token: second_user.token + "xxx", 
                serverId: server.id 
            }));
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
            expect(body.statusCode).toEqual(401);
        }
    });

    test('404', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];

        if (first_user && second_user && server) {
            ({ status, body } = await serverService.joinServer({ 
                token: second_user.token, 
                serverId: server.id + 'xxx'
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