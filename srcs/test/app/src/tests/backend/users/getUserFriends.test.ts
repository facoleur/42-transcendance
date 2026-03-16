

import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";

describe('GET /api/users/me/friends', () => {

    let createdUsers: User[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 1; i++) {
            ({ status, body, token } = await userService.createUser({
                username: "mikegetuserfriend"
            }));
            createdUsers.push({...body, token});
        }
    });

    test('200', async () => {
        
        const user = createdUsers[0];
        if (user) {
            ({ status, body } = await userService.getUserFriends({ token: user.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

        }
    });

    test('200 1 friend', async () => {
        
        const user = createdUsers[0];
        if (user) {
            ({ status, body } = await userService.getUserFriends({ token: user.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);

        }
    });


    test('401', async () => {
        const { status, body } = await userService.getUserFriends({ token: 'tttt' });
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
        expect(body.statusCode).toEqual(401);
    });

    

    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        createdUsers = [];
    })
});


