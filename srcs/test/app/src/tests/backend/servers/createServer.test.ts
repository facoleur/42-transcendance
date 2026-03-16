import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";

describe('POST /api/servers', () => {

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
            ({ status, body } = await serverService.createServer({
                token: first_user.token,
                name: `servcrs${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token});
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
        }         
    });

    test('400', async () => {
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await serverService.createServer({
                token: first_user.token,
                name: ``
            }));
            createdServers.push({...body, token: first_user.token});
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }
    })
 
    test('401', async () => {
        const { status, body } = await serverService.createServer({
            token: "",
            name: `servcrs${Date.now()}`
        });
        expect(status).toBe(401);
        expect(body.message).toMatch("Unauthorized");
        expect(body.statusCode).toEqual(401);
    });

    

    test('409', async () => {
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await serverService.createServer({
                token: token,
                name: `servcrs`
            }));
            createdServers.push({ ...body, token: first_user.token });
            ({ status, body } = await serverService.createServer({
                token: token,
                name: `servcrs`
            }));
            createdServers.push({ ...body, token: first_user.token });
            expect(status).toBe(409);
            expect(body.message).toBe("Server name already exists");
            expect(body.statusCode).toEqual(409);
        }
      
    });

   

    afterEach(async () => {
        await serverService.cleanUp({ createdServers, createdChannels: [], createdUsers });        createdServers = [];
        createdUsers = [];        
    })
});
