

import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";

describe('POST /api/users/me/friends', () => {

    let createdUsers: User[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser({
                username: `createUserFriend${i+1}`
            }));
            createdUsers.push({...body, token});
        }
    });

    test('200', async () => {
        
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

     test('200 (reverse request)', async () => {
        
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

            ({ status, body } = await userService.createUserFriend({ 
                token: user2.token,
                targetUsername: user1.username
            }));
            expect(status).toBe(200);
            expect(body.statusCode).toBe(200);
            expect(body.message).toMatch("OK");


            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);

        }
    });


    test('400 (bad body)', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.createUserFriend({ 
                token: user1.token,
                targetUsername: "ne"
            }));
            expect(status).toBe(400);
            expect(body.statusCode).toBe(400);
            expect(body.message).toMatch("Bad request");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

        }
    });

    test('400 (empty body)', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.createUserFriend({ 
                token: user1.token,
                targetUsername: ""
            }));
            expect(status).toBe(400);
            expect(body.statusCode).toBe(400);
            expect(body.message).toMatch("Bad request");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

        }
    });

    test('400 (request already sent)', async () => {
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

            ({ status, body } = await userService.createUserFriend({ 
                token: user1.token,
                targetUsername: user2.username
            }));
            expect(status).toBe(400);
            expect(body.statusCode).toBe(400);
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
            ({ status, body } = await userService.createUserFriend({ 
                token: user1.token,
                targetUsername: user2.username
            }));
            expect(status).toBe(200);
            expect(body.statusCode).toBe(200);
            expect(body.message).toMatch("Request sent");

            ({ status, body } = await userService.createUserFriend({ 
                token: user1.token,
                targetUsername: user1.username
            }));
            expect(status).toBe(400);
            expect(body.statusCode).toBe(400);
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
            ({ status, body } = await userService.createUserFriend({ 
                token: user1.token + "401",
                targetUsername: user2.username
            }));
            expect(status).toBe(401);
            expect(body.statusCode).toBe(401);
            expect(body.message).toMatch("Unauthorized");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);
        }
    });


    test('403 (if user blocked', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.blockUser({
                token: user1.token,
                targetUserId: user2.id
            }));
            expect(status).toBe(200);
            expect(body.statusCode).toBe(200);
            expect(body.message).toMatch("User blocked");

            ({ status, body } = await userService.createUserFriend({ 
                token: user1.token,
                targetUsername: user2.username
            }));
            expect(status).toBe(403);
            expect(body.statusCode).toBe(403);
            expect(body.message).toMatch("Forbidden");

            ({ status, body } = await userService.updateUserFriend({ 
                token: user2.token,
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

    test('404', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2) {
            ({ status, body } = await userService.createUserFriend({ 
                token: user1.token,
                targetUsername: user2.username + "1"
            }));
            expect(status).toBe(404);
            expect(body.statusCode).toBe(404);
            expect(body.message).toMatch("Not found");

            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);
        }
    });


    // test('200 1 friend', async () => {
        
    //     const user = createdUsers[0];
    //     if (user) {
    //         ({ status, body } = await userService.getUserFriends({ token: user.token }));
    //         expect(status).toBe(200);
    //         expect(body).toBeInstanceOf(Array);
    //         expect(body.length).toBe(0);

    //     }
    // });


    // test('401', async () => {
    //     const { status, body } = await userService.getUserFriends({ token: 'tttt' });
    //     expect(status).toBe(401);
    //     expect(body.message).toBe("Unauthorized");
    //     expect(body.statusCode).toEqual(401);
    // });

    

    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        createdUsers = [];
    })
});


