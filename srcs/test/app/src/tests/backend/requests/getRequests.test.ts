import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { requestService, type Request } from "../../../services/request.service.js";

describe('GET /api/requests/', () => {
    let createdUsers: User[] = [];
    let createdRequests: Request[] = [];
    let status: number, body: any, token: string;


    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        
    });

    test('200', async () => {
        const user = createdUsers[0];
        if (user) {
            ({ status, body } = await requestService.getRequests({
                token: user.token
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
        }

    });

    test('401', async () => {
        ({ status, body } = await requestService.getRequests({ token: '' }));
        expect(status).toBe(401);
        expect(body.message).toMatch("Unauthorized");
        expect(body.statusCode).toEqual(401);
    });


    afterEach(async () => {
        await requestService.cleanUp({ createdRequests, createdUsers });
        createdUsers = [];
        createdRequests = [];
    });

});
