
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import { channelService, type Channel } from "../../../services/channel.service.js";

describe('GET /api/users/me/serverBans', () => {

    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let createdChannels: Channel[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await serverService.createServer({
                token: user1.token,
                name: `getServerBans${Date.now()}`
            }));
            createdServers.push({...body, token: user1.token});
            const server = createdServers[0];
            if (server) {
                ({ status, body } = await serverService.banServer({
                    token: user1.token,
                    serverId: server!.id,
                    targetUserId: user2.id
                }));                
            }
        }
    });

    test('200', async () => {
      
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        const server = createdServers[0];
        if (user1 && user2 && server) {
            ({ status, body } = await userService.getUserServersBans({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

            ({ status, body } = await userService.getUserServersBans({ token: user2.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);
            body = body[0];
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body.id).toEqual(server.id);
            expect(body.name).toMatch(server.name);
        }
    });

   
    afterEach(async () => {
        await serverService.cleanUp({ createdUsers, createdServers, createdChannels });
        createdUsers = [];
        createdServers = [];
        createdChannels = [];
    });

});
