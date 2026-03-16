import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { serverService, type Server } from "../../../services/server.service.js";
import { channelService, type Channel } from "../../../services/channel.service.js";

describe('PATCH /api/channels/:channelId', () => {

    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let createdChannels: Channel[] = [];
    let status, body, token: string

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await serverService.createServer({ 
                token: first_user.token, 
                name: `servuch${Date.now()}` 
            }));
            createdServers.push({...body, token: first_user.token});
            const server = createdServers[0];
            if (server) {
                for (let i = 0; i < 2; i++) {
                    ({ status, body } = await channelService.createChannel({ 
                        token: first_user.token, 
                        type: "voice",
                        serverId: server.id,
                        name: `chan${i}`,
                    }));
                    createdChannels.push({...body, token: first_user.token});
                }
                
            }
        }        
        
    });
    
    test('200', async () => {

        const first_user = createdUsers[0];
        const channel = createdChannels[0];
        if (first_user && channel) {
            ({ status, body } = await channelService.updateChannel({ 
                token: first_user.token, 
                channelId: channel.id,
                name: "chin" 
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty("id");
            expect(body).toHaveProperty("name");
            expect(body.name).toBe("chin");
            expect(body).toHaveProperty("serverId");
            expect(body).toHaveProperty("type");
        }
        
    });

    test('400', async () => {
        const first_user = createdUsers[0];
        const channel = createdChannels[0];
        if (first_user && channel) {
            ({ status, body } = await channelService.updateChannel({ 
                token: first_user.token, 
                channelId: channel.id,
                name: "" 
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
        }

    });


    test('401', async () => {
        const first_user = createdUsers[0];
        const channel = createdChannels[0];
        if (first_user && channel) {  
            ({ status, body } = await channelService.updateChannel({ 
                token: "", 
                channelId: channel.id,
                name: "patchchin" 
            }));
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
            expect(body.statusCode).toEqual(401);
        }
    });

    test('403', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const channel = createdChannels[0];
        if (first_user && second_user && channel) {
            ({ status, body } = await channelService.updateChannel({ 
                token: second_user.token, 
                channelId: channel.id,
                name: "chin" 
            }));
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
            expect(body.statusCode).toEqual(403);
        }
        
    });
    test('404', async () => {
        const first_user = createdUsers[0];
        const channel = createdChannels[0];
        if (first_user && channel) {
            ({ status, body } = await channelService.updateChannel({ 
                token: first_user.token, 
                channelId: channel.id + "not found",
                name: "chin" 
            }));
            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
            expect(body.statusCode).toEqual(404);
        }
    });
    test('409', async () => {
        const first_user = createdUsers[0];
        const first_channel = createdChannels[0];
        const second_channel = createdChannels[1];
        if (first_user && first_channel && second_channel) {
            ({ status, body } = await channelService.updateChannel({ 
                token: first_user.token, 
                channelId: second_channel.id,
                name: first_channel.name 
            }));
            expect(status).toBe(409);
            expect(body.message).toMatch("Channel name already exists");
            expect(body.statusCode).toEqual(409);
        }
    });

    afterEach(async () => {
        await channelService.cleanUp({ createdServers, createdChannels, createdMessages: [], createdUsers });
        createdServers = [];
        createdChannels = [];
        createdUsers = [];
        
    });

});