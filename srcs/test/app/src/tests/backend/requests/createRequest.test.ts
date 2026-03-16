import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";
import { requestService, type Request } from "../../../services/request.service.js";

describe('POST /api/requests/', () => {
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
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            ({ status, body } = await requestService.createRequest({
                token: first_user.token,
                receiverId: second_user.id
            }));
            createdRequests.push({...body, token: first_user.token});
            expect(status).toBe(200);
            expect(body).toHaveProperty("id");
            expect(body).toHaveProperty("senderId");
            expect(body).toHaveProperty("receiverId");
            expect(body).toHaveProperty("status");

            expect(body.senderId).toEqual(first_user.id);
            expect(body.receiverId).toEqual(second_user.id);
            expect(body.status).toMatch("pending");
        }

    });

    test('400 (body)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            ({ status, body } = await requestService.createRequest({
                token: first_user.token,
                receiverId: ''
            }));
            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
        }

    });

    test('400 (same user)', async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            ({ status, body } = await requestService.createRequest({
                token: first_user.token,
                receiverId: first_user.id
            }));

            expect(status).toBe(400);
            expect(body.message).toMatch("Bad request");
            expect(body.statusCode).toEqual(400);
            
        }
    });

    test('401', async () => {
        ({ status, body } = await requestService.createRequest({ token: '', receiverId: 'hehee333' }));
        expect(status).toBe(401);
        expect(body.message).toMatch("Unauthorized");
        expect(body.statusCode).toEqual(401);
    });


    test('404', async () => {
        const first_user = createdUsers[0];
        if (first_user) {
            ({ status, body } = await requestService.createRequest({ 
                token: first_user.token, 
                receiverId: 'hehee333' 
            }));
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
