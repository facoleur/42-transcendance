import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import { channelService, type Channel } from "../../../services/channel.service.js";

describe('GET /api/channels/:channelId', () => {
    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let createdChannels: Channel[] = [];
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
                name: `servgetch${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token});
            ({ status, body } = await channelService.createChannel({ 
                token: first_user.token, 
                type: "voice",
                serverId: body.id,
                name: "chan",        
            }));
            createdChannels.push({...body, token: first_user.token});
        }
    });
    
    test('200', async () => {
        const first_user = createdUsers[0];
        const channel = createdChannels[0];
        if (first_user && channel) {
            ({ status, body } = await channelService.getChannel({ 
                token: first_user.token, 
                channelId: channel.id    
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('name');
            expect(body).toHaveProperty('serverId');
            expect(body).toHaveProperty('type');
        }
    });

    test('400', async () => {
        const first_user = createdUsers[0];
        const channel = createdChannels[0];
        if (first_user && channel) {
            ({ status, body } = await channelService.getChannel({ 
                token: first_user.token, 
                channelId: '',
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
        }

    });

    test('401', async () => {
        const first_user = createdUsers[0];
        const channel = createdChannels[0];
        if (first_user && channel) {
            ({ status, body } = await channelService.getChannel({ 
                token: "", 
                channelId: channel.id    
            }));
            expect(status).toBe(401);
            expect(body.statusCode).toBe(401);
            expect(body.message).toMatch("Unauthorized");
        }
    });

    test('403 (server [voice, text])', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const channel = createdChannels[0];
        if (first_user && second_user && channel) {
            ({ status, body } = await channelService.getChannel({ 
                token: second_user.token, 
                channelId: channel.id    
            }));
            expect(status).toBe(403);
            expect(body.statusCode).toBe(403);
            expect(body.message).toMatch("Forbidden");
        }
        
    }),

    test('404', async () => {
        const first_user = createdUsers[0];
        const channel = createdChannels[0];
        if (first_user && channel) {
            ({ status, body } = await channelService.getChannel({ 
                token: first_user.token, 
                channelId: "haha"   
            }));
            expect(status).toBe(404);
            expect(body.statusCode).toBe(404);
            expect(body.message).toMatch("Not found");
        }
    });


    afterEach(async () => {
        await channelService.cleanUp({ createdServers, createdChannels, createdMessages: [], createdUsers });
        createdServers = [];
        createdChannels = [];
        createdUsers = [];
    });

});