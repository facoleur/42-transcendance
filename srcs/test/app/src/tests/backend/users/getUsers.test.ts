import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../services/user.service.js";



describe('GET /api/users', () => {

    let createdUsers: User[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 1; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
    });

    test("200", async () => {
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await userService.getUsers({ token: first_user.token }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
        }        
    });

    test('401', async () => {
        const { status, body } = await userService.getUsers({ token: '' });
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
        expect(body.statusCode).toBe(401);
    });

    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        createdUsers = [];
    });
   
});