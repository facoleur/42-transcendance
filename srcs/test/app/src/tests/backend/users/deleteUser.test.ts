import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";

describe('DELETE /api/users/me', () => {

    let createdUsers: User[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 1; i++) {
            ({ status, body, token } = await userService.createUser({
                username: "mikedeluser"
            }));
            createdUsers.push({...body, token});
        }
    });

    test('200', async () => {
        
        const user = createdUsers[0];
        if (user) {
            ({ status, body } = await userService.deleteUser({ token: user.token }));
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('username');
            expect(body).toHaveProperty('bio');
            expect(body).toHaveProperty('avatar');
            expect(body).toHaveProperty('email');
            expect(body).toHaveProperty('createdAt');
            expect(body.username).toBe('mikedeluser')
        }
    });

    test('401', async () => {
        const { status, body } = await userService.deleteUser({ token: 'tttt' });
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
        expect(body.statusCode).toEqual(401);
    });

    

    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        createdUsers = [];
    })
});


