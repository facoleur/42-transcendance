

import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";

describe('PATCH /api/users/me/friends', () => {

    let createdUsers: User[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser({
                username: `updateUserFriend${i+1}`
            }));
            createdUsers.push({...body, token});
        }
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.createUserFriend({ 
                token: user1.token,
                targetUsername: user2.username
            }));
            expect(status).toBe(200);
            expect(body.statusCode).toBe(200);
            expect(body.message).toMatch("Request sent");
        }
    });

    test('200 (accept)', async () => {
        
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.updateUserFriend({ 
                token: user2.token,
                targetUserId: user1.id,
                status: "accept"
            }));
            expect(status).toBe(200);
            expect(body.statusCode).toEqual(200);
            expect(body.message).toMatch("OK");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);

        }
    });

    test('200 (reject)', async () => {
        
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.updateUserFriend({ 
                token: user2.token,
                targetUserId: user1.id,
                status: "reject"
            }));
            expect(status).toBe(200);
            expect(body.statusCode).toEqual(200);
            expect(body.message).toMatch("OK");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);
        }
    });

    test('200 (cancel)', async () => {
        
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.updateUserFriend({ 
                token: user1.token,
                targetUserId: user2.id,
                status: "cancel"
            }));
            expect(status).toBe(200);
            expect(body.statusCode).toEqual(200);
            expect(body.message).toMatch("OK");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);
        }
    });

    test('200 (accept if reverse request was sent already, trying to create)', async () => {
        
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.createUserFriend({ 
                token: user2.token,
                targetUsername: user1.username,
            }));
            expect(status).toBe(200);
            expect(body.statusCode).toEqual(200);
            expect(body.message).toMatch("OK");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);
        }
    });

    test('400 (empty status', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.updateUserFriend({ 
                token: user1.token,
                targetUserId: user2.id,
                status: ""
            }));
            expect(status).toBe(400);
            expect(body.statusCode).toEqual(400);
            expect(body.message).toMatch("Bad request");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);
        }
    });

    test('400 (wrong status', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.updateUserFriend({ 
                token: user1.token,
                targetUserId: user2.id,
                status: "cance"
            }));
            expect(status).toBe(400);
            expect(body.statusCode).toEqual(400);
            expect(body.message).toMatch("Bad request");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);
        }
    });

    test('400 (request to self', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.updateUserFriend({ 
                token: user1.token,
                targetUserId: user1.id,
                status: "accept"
            }));
            expect(status).toBe(400);
            expect(body.statusCode).toEqual(400);
            expect(body.message).toMatch("Bad request");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

        }
    });

    test('400 (empty target', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.updateUserFriend({ 
                token: user1.token,
                targetUserId: "",
                status: "accept"
            }));
            expect(status).toBe(400);
            expect(body.statusCode).toEqual(400);
            expect(body.message).toMatch("Bad request");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

        }
    });

    test('401', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.updateUserFriend({ 
                token: user2.token + "401",
                targetUserId: user1.id,
                status: "accept"
            }));
            expect(status).toBe(401);
            expect(body.statusCode).toEqual(401);
            expect(body.message).toMatch("Unauthorized");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

        }
    });

    test('404', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.updateUserFriend({ 
                token: user2.token,
                targetUserId: user1.id + "404",
                status: "accept"
            }));
            expect(status).toBe(404);
            expect(body.statusCode).toEqual(404);
            expect(body.message).toMatch("Not found");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

        }
    });
    

    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        createdUsers = [];
    })
});


