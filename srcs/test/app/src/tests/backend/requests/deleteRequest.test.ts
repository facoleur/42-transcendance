import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../services/user.service.js";
import { requestService, type Request } from "../../services/request.service.js";

describe('DELETE /api/requests/:requestId', () => {
    let createdUsers: User[] = [];
    let createdRequests: Request[] = [];
    let status: number, body: any, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 3; i++) {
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
            createdRequests.push({...body, token: first_user.token});
        }  
    });

    test('200', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const request = createdRequests[0];
        if (first_user && second_user && request) {
            ({ status, body } = await requestService.deleteRequest({
                token: second_user.token,
                requestId: request.id
            }));
            expect(status).toBe(200);
            expect(body).toHaveProperty("id");
            expect(body).toHaveProperty("senderId");
            expect(body).toHaveProperty("receiverId");
            expect(body).toHaveProperty("status");
            expect(body.senderId).toEqual(first_user.id);
            expect(body.receiverId).toEqual(second_user.id);
        }
    });

    test('400', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const request = createdRequests[0];
        if (first_user && second_user && request) {
            ({ status, body } = await requestService.deleteRequest({
                token: first_user.token,
                requestId: '',
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
        }
    });

    test('401', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const request = createdRequests[0];
        if (first_user && second_user && request) {
            ({ status, body } = await requestService.deleteRequest({
                token: '',
                requestId: request.id,
            }));
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
            expect(body.statusCode).toEqual(401);
        }
    });

    test('403', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const third_user = createdUsers[2];
        const request = createdRequests[0];
        if (first_user && second_user && third_user && request) {
            ({ status, body } = await requestService.deleteRequest({
                token: third_user.token,
                requestId: request.id,
            }));
            console.log("403: ", body);
            expect(status).toBe(403);
            expect(body.message).toMatch("Forbidden");
            expect(body.statusCode).toEqual(403);
        }
    });

    test('404', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const request = createdRequests[0];
        if (first_user && second_user && request) {
            ({ status, body } = await requestService.deleteRequest({
                token: second_user.token,
                requestId: 'not found',
            }));
            console.log("404: ", body);
            expect(status).toBe(404);
            expect(body.message).toMatch("Not found");
            expect(body.statusCode).toEqual(404);
        }
    });


    afterEach(async () => {
        await requestService.cleanUp({ createdRequests, createdUsers });
        createdUsers = [];
        createdRequests = [];
    });

});
