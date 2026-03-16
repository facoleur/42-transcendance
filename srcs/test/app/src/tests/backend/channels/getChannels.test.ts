import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import { channelService } from "../../../services/channel.service.js";


describe('GET /api/channels', () => {
    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});
        ({ status, body } = await serverService.createServer({ token: token, name: "channelserver" }));
        createdServers.push({ ...body, token });

    });

    test('200', async () => {
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await channelService.getChannels({ token: first_user.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
        }
    });

    test('401', async () => {
        
        ({ status, body } = await channelService.getChannels({ token: "" }));
        expect(status).toBe(401);
        expect(body.statusCode).toEqual(401);
        expect(body.message).toMatch("Unauthorized");
    });

    afterEach(async () => {
        await channelService.cleanUp({ createdServers, createdChannels: [], createdMessages: [], createdUsers });
        createdServers = [];
        createdUsers = [];
    });

});