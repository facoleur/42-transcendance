import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";

describe('GET /api/users/me/servers', () => {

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
                name: `getUserServers${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token});
        }
    });

    test('200', async () => {
      
        const user = createdUsers[0];
        if (user) {
            ({ status, body } = await userService.getUserServers(user.token));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);
        }
    });

    test('200 (1 server 1 admin)', async () => {
      
        const user = createdUsers[0];
        const server = createdServers[0];
        if (user && server) {
            ({ status, body } = await userService.getUserServers(user.token));
            // console.log("bod: ", body);
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);
            body = body[0];
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body).toHaveProperty('role');

            expect(body.id).toMatch(server.id);
            expect(body.role).toMatch("admin");
            expect(body.name).toMatch(server.name);
        }
    });

    test('200 (1 server 1 admin, 1 user)', async () => {
      
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (first_user && second_user && server) {
            ({ status, body } = await serverService.joinServer({
                token: second_user.token,
                serverId: server.id
            }));

            ({ status, body } = await userService.getUserServers(second_user.token));
            console.log("bod: ", body);
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);
            body = body[0];
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body).toHaveProperty('role');

            expect(body.id).toMatch(server.id);
            expect(body.role).toMatch("user");
            expect(body.name).toMatch(server.name);

            ({ status, body } = await userService.getUserServers(first_user.token));
            console.log("bod: ", body);
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);
            body = body[0];
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body).toHaveProperty('role');

            expect(body.id).toMatch(server.id);
            expect(body.role).toMatch("admin");
            expect(body.name).toMatch(server.name);
        }
    });

    

    test('401', async () => {
        const { status, body } = await userService.getUserServers("");
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
    });
    

    afterEach(async () => {
        await serverService.cleanUp({ createdUsers, createdServers, createdChannels: [] });
        createdUsers = [];
        createdServers = []
    });

});
