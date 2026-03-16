import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { serverService, type Server } from "../../../services/server.service.js";
import { userService, type User } from "../../../services/user.service.js";

describe('GET /api/servers', () => {
  
    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 1; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
    });
    

    test('200', async () => {
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await serverService.getServers({
                token: first_user.token
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
        }
    });

    test('401', async () => {        
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await serverService.getServers({ token: first_user.token + '1' }));
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
        }
    });

    test.todo('403 (forbidden/banned)');

    afterEach(async () => {
        await serverService.cleanUp({ createdServers, createdChannels: [], createdUsers });        createdServers = [];
        createdServers = [];
        createdUsers = [];
    })

});