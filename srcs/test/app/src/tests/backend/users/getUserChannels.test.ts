
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import { channelService, type Channel } from "../../../services/channel.service.js";

describe('GET /api/users/me/channels', () => {

    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let createdChannels: Channel[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 3; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await serverService.createServer({
                token: first_user.token,
                name: `getUserChannels${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token});
            const server = createdServers[0];

            ({ status, body } = await channelService.createChannel({
                token: first_user.token,
                name: `getUserChannels${Date.now()}`,
                serverId: server!.id,
                type: "voice"
            }));
            createdChannels.push({...body, token: first_user.token});

        }
    });

    test('200', async () => {
      
        const user = createdUsers[0];
        if (user) {
            ({ status, body } = await userService.getUserChannels({ token: user.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);
            body = body[0];
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body).toHaveProperty('serverId');
            expect(body).toHaveProperty('type');
        }
    });

    test('200 (1 server chan 1 dm chan)', async () => {
      
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        const user3 = createdUsers[2];

        if (user1 && user2 && user3) {
            ({ status, body } = await userService.createUserFriend({ token: user1.token, targetUsername: user2.username}));
            ({ status, body } = await userService.updateUserFriend({ token: user2.token, targetUserId: user1.id, status: "accept"}));

            ({ status, body } = await userService.getUserChannels({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(2);
            const chan1 = body[0];
            const chan2 = body[1];

            expect(chan1).toHaveProperty('id');
            expect(chan1).toHaveProperty('name');
            expect(chan1).toHaveProperty('serverId');
            expect(chan1).toHaveProperty('type');
            expect(chan2).toHaveProperty('id');
            expect(chan2).toHaveProperty('name');
            expect(chan2).toHaveProperty('serverId');
            expect(chan2).toHaveProperty('type');

            ({ status, body } = await userService.getUserChannels({ token: user2.token }));
            expect(body.length).toEqual(1);

            ({ status, body } = await userService.getUserChannels({ token: user3.token }));
            expect(body.length).toEqual(0);

            // body = body[0];
            // expect(body).toHaveProperty('id');
            // expect(body).toHaveProperty('name');
            // expect(body).toHaveProperty('serverId');
            // expect(body).toHaveProperty('type');
        }
    });



    
    

    afterEach(async () => {
        await serverService.cleanUp({ createdUsers, createdServers, createdChannels });
        createdUsers = [];
        createdServers = [];
        createdChannels = [];
    });

});
