import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { requestService, type Request } from "../../../services/request.service.js";

describe('GET /api/users/me/requestsReceived', () => {

    let createdUsers: User[] = [];
    let createdRequests: Request[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
    });

    test('200 (no requests)', async () => {
      
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await requestService.getRequestsReceived({token: first_user.token}));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(0);
        }
    });

    test('200 (1 request sent)', async () => {
      
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];

        if (first_user && second_user) {
            ({ status, body } = await requestService.createRequest({
                token: first_user.token,
                receiverId: second_user.id
            }));
            createdRequests.push({...body, token: first_user.token});
            expect(status).toBe(200);
            expect(body).toHaveProperty('id');
            expect(body).toHaveProperty('senderId');
            expect(body).toHaveProperty('receiverId');
            expect(body).toHaveProperty('status');
            expect(body.senderId).toMatch(first_user.id);
            expect(body.receiverId).toMatch(second_user.id);
            expect(body.status).toMatch('pending');
            ({ status, body } = await requestService.getRequestsReceived({token: second_user.token}));           
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBe(1);
        }
    });

    test('401', async () => {
        const { status, body } = await requestService.getRequestsReceived({token: ""});
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
    });

    

    afterEach(async () => {
        await requestService.cleanUp({ createdUsers, createdRequests });
        createdUsers = [];
        createdRequests = [];
    });

});
