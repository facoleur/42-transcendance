
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";

describe('DELETE /api/users/me/friends', () => {

    let createdUsers: User[] = [];
    let friend: User | null;
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 3; i++) {
            ({ status, body, token } = await userService.createUser({
                username: `deleteUserFriend${i+1}`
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
            // console.log("bod", body);
            friend = body[0];
            ({ status, body } = await userService.getUserFriends({ token: user2.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);
        }
    });

    test('200', async () => {
        
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        if (user1 && user2 && friend) {
            ({ status, body } = await userService.deleteUserFriend({ token: user1.token, targetUserId: friend.id }));
            expect(status).toBe(200);
            expect(body.statusCode).toEqual(200);
            expect(body.message).toMatch("OK");
            
            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

            ({ status, body } = await userService.getUserFriends({ token: user2.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);
        }
    });

    test('200', async () => {
        const user1 = createdUsers[0];
        const user2 = createdUsers[1];
        const user3 = createdUsers[2];
        if (user1 && user2 && user3 && friend) {
            ({ status, body } = await userService.deleteUserFriend({ token: user1.token, targetUserId: user3.id }));
            expect(status).toBe(200);
            expect(body.statusCode).toEqual(200);
            expect(body.message).toMatch("OK");
            
            ({ status, body } = await userService.getUserFriends({ token: user1.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);

            ({ status, body } = await userService.getUserFriends({ token: user2.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);

            ({ status, body } = await userService.getUserFriends({ token: user3.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);
        }
    });
   

    test.todo('400', async () => {
       
    });

    test.todo('401', async () => {
        
    });

    test.todo('404', async () => {
       
    });
    

    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        createdUsers = [];
    })
});


