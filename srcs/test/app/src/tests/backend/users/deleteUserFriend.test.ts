import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../services/user.service.js";
import { requestService, type Request } from "../../services/request.service.js";
import { channelService } from "../../services/channel.service.js";

describe('DELETE /api/users/me/friends/:friendId', () => {

    let createdUsers: User[] = [];
    let createdRequests: Request[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            ({ status, body } = await requestService.createRequest({
                token: first_user.token,
                receiverId: second_user.id
            }));
            createdRequests.push({...body, token: first_user.token})
            expect(status).toBe(200);
            ({ status, body } = await requestService.updateRequest({
                token: first_user.token,
                requestId: body.id,
                status: "accepted"
            }));
            expect(status).toBe(200);
            ({ status, body} = await channelService.getChannels({ token: first_user.token }));
            expect(status).toBe(200);
            expect(body.length).toEqual(1);
            expect(body.type).toEqual('dm');
        }
    });

    test('200', async () => {
        
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            ({ status, body } = await userService.deleteUserFriend({ 
                token: first_user.token,
                targetUserId: second_user.id
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('username');
            expect(body).toHaveProperty('bio');
            expect(body).toHaveProperty('avatar');
            expect(body).toHaveProperty('email');
            expect(body).toHaveProperty('createdAt');

            ({ status, body } = await userService.getUserFriends({
                token: first_user.token
            }));
            expect(status).toBe(200);
            expect(body.length).toEqual(0);
        }
    });

    test('400', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            const { status, body } = await userService.deleteUserFriend({ 
                token: 'tttt' ,
                targetUserId: ''
            });
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(401);
        }
    });
    

    test('401', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            const { status, body } = await userService.deleteUserFriend({ 
                token: 'tttt' ,
                targetUserId: second_user.id
            });
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
            expect(body.statusCode).toEqual(401);
        }
    });

    test('404', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            const { status, body } = await userService.deleteUserFriend({ 
                token: 'tttt' ,
                targetUserId: second_user.id + '404'
            });
            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
            expect(body.statusCode).toEqual(404);
        }
    });

    

    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        for (const request of createdRequests) {
            if (request?.id)
                await requestService.deleteRequest({ token: request.token, requestId: request.id });
        }
        createdUsers = [];
        createdRequests = [];
    })
});


