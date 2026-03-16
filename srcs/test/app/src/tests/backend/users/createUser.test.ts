import { afterEach, describe, expect, test } from "vitest";
import { userService, type User } from "../../../services/user.service.js";

describe('POST /api/users', () => {
    let createdUsers: User[] = [];
    let status, body, token: string;
    

    test('200', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body).toHaveProperty('username');
        expect(body).toHaveProperty('bio');
        expect(body).toHaveProperty('avatar');
        expect(body).toHaveProperty('email');
        expect(body).toHaveProperty('createdAt');
    });

    test.todo('400 (invalid username)', async () => {
        let { status, body, token } = await userService.createUser({
            username: ""
        });
        createdUsers.push({ ...body, token });
       
        expect(status).toBe(400);
        expect(body.message).toMatch("Bad request");
    });

    test.todo('400 (invalid email)', async () => {
        let { status, body, token } = await userService.createUser({
            email: ""
        });
        createdUsers.push({ ...body, token });
        expect(status).toBe(400);
        expect(body.message).toMatch("Bad request");
    });

    test.todo('400 (invalid password)', async () => {
        let { status, body, token } = await userService.createUser({
            password: ""
        });
        createdUsers.push({ ...body, token });
       
        expect(status).toBe(400);
        expect(body.message).toMatch("Bad request");
    });

     test.todo('400 (invalid firstName)', async () => {
        let { status, body, token } = await userService.createUser({
            firstName: ""
        });
        createdUsers.push({ ...body, token });
       
        expect(status).toBe(400);
        expect(body.message).toMatch("Bad request");
    });

    test.todo('400 (invalid lastName)', async () => {
        let { status, body, token } = await userService.createUser({
            lastName: ""
        });
        createdUsers.push({ ...body, token });
       
        expect(status).toBe(400);
        expect(body.message).toMatch("Bad request");
    });

    test.todo('409', async () => {
        let { status, body, token } = await userService.createUser({
            username: "409user",
            email: "4091user@gmail.com"
        });
        createdUsers.push({ ...body, token });
        ({ status, body, token } = await userService.createUser({ username: body.username }));
        createdUsers.push({ ...body, token });
        expect(status).toBe(409);
        expect(body.message).toMatch("User exists with same email");
    });

    
    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        createdUsers = [];
    });
});
