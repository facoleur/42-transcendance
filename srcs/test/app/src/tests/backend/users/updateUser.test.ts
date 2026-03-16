import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";



describe('PATCH /api/users/me', () => {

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
            ({ status, body } = await userService.patchUser({
                token: token,
                bio: 'I am me',
            }));
            expect(status).toBe(200);
            expect(body.bio).toMatch("I am me");
        }
    });

    test("401", async () => {
        
        ({ status, body } = await userService.patchUser({
            token: "",
            bio: "chi",
        }));
        
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
         expect(body.statusCode).toEqual(401)
    });

   

    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        createdUsers = [];
    })

});