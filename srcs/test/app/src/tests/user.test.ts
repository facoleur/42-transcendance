import { describe, test, expect, beforeAll, afterAll } from 'vitest'
import { userService } from '../services/user.service.js';

const user = {
    username: "mike",
    email: "m@gmail.com",
    password: "mike",
    firstName: "mike",
    lastName: "mike",
}

describe('POST /api/users', () => {

    test('can create a new user', async () => {
        let { status, body } = await userService.createUser(user);
    
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body.email).toBe('m@gmail.com');
        expect(body.username).toBe(user.username);
        ({ status, body } = await userService.getToken({ username: user.username, password: user.password}))
        await userService.deleteUser({
            token: body.access_token 
        });
    });

    test('cannot create duplicate user', async () => {
        let createdUser;
        let { status, body } = await userService.createUser(user);
        createdUser = body;
        ({ status, body } = await userService.createUser(user))
        expect(status).toBe(409);
        expect(body.message).toMatch("User exists with same email");
        // await userService.deleteUser(createdUser.id);
    });

    test('cannot create duplicate username', async () => {
        let createdUser;
        let { status, body } = await userService.createUser(user);
        createdUser = body;
        const newUser = () => ({ ...user,  email: "a@gmail.com" });
        ({ status, body } = await userService.createUser(newUser()));
        expect(status).toBe(409);     
        expect(body.message).toMatch("User exists with same username");     
        // await userService.deleteUser(createdUser.id); 
    });

    test('cannot create duplicate email', async () => {
        let createdUser;
        let { status, body } = await userService.createUser(user);
        createdUser = body;
        const newUser = () => ({ ...user,  username: "mikey" });
        ({ status, body } = await userService.createUser(newUser()));
        expect(status).toBe(409); 
        expect(body.message).toMatch("User exists with same email");       
        // await userService.deleteUser({ token });
    });

    test('cannot create empty username', async () => {
        const newUser = () => ({ ...user, username: "" });
        const { status, body } = await userService.createUser(newUser());
        expect(status).toBe(400);  
        expect(body.message).toBe("User name is missing")      
    });

    test('cannot create invalid email', async () => {
        const newUser = () => ({ ...user, username: "chi", email: "c" });
        const { status, body } = await userService.createUser(newUser());
        expect(status).toBe(400);  
        expect(body.message).toBe("error-invalid-email")      
    })
});

describe('GET /api/users', () => {

    test('cannot get list of users if not authenticated', async () => {
        const { status, body } = await userService.getUsers("");
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
    });

    test("can get list of users if authenticated", async () => {
        let createdUser;
        let { status, body } = await userService.createUser(user);
        createdUser = body;
        if (status === 200) {
            ({ status, body } = await userService.getToken({username: user.username, password: user.password}));
            const token = body.access_token;

            if (token) {
                ({ status, body } = await userService.getUsers(token));
            }
            try {

                expect(status).toBe(200);
                expect(body.length).toBeGreaterThan(0);
                // expect(body[0]).toHaveProperty('id');
                // expect(body.find.username).toBe("mike");
            } finally  {
                await userService.deleteUser({ token });  
            }
        }  
            
    });
});

describe('GET /api/users/me', () => {

    test('cannot identify if not authenticated', async () => {
        const { status, body } = await userService.getUsersMe("");
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
    });

    test('can identify if authenticated', async () => {
        let createdUser;
        let { status, body } = await userService.createUser(user);
        createdUser = body;
        ({ status, body } = await userService.getToken({username: user.username, password: user.password}));
        const token = body.access_token;
       
        ({ status, body } = await userService.getUsersMe(token));
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body).toHaveProperty('createdAt');
        expect(body.username).toBe('mike')
        await userService.deleteUser({ token });
    });
});

describe('PATCH /api/users/me', () => {

    test("cannnot update user if not authenticated", async () => {
        
        const { status, body } = await userService.patchUser({
            token: "",
            bio: "chi",
        });
        
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized")
    });

    test("can update bio", async () => {
        let createdUser;
        let { status, body } = await userService.createUser(user);
        createdUser = body;

        ({ status, body } = await userService.getToken({username: user.username, password: user.password}));
        const token = body.access_token;

        ({ status, body } = await userService.patchUser({
            token: token,
            bio: 'I am me',
        }));
        expect(status).toBe(200);
        expect(body.bio).toBe("I am me");
        await userService.deleteUser({ token });
    });

});


describe('GET /api/users/me/friends', () => {

    test('cannot get friends if not authenticated', async () => {
        const { status, body } = await userService.getUserFriends("");
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
    });

    test('can get friends if authenticated', async () => {
        let createdUser;
        let { status, body } = await userService.createUser(user);
        createdUser = body;
      
        ({ status, body } = await userService.getToken({username: user.username, password: user.password}));
        const token = body.access_token;

        ({ status, body } = await userService.getUserFriends(token));
        expect(status).toBe(200);
        expect(body).toBeInstanceOf(Array);
        expect(body.length).toBe(0);
        await userService.deleteUser({ token });
    });
});


describe('GET /api/users/me/servers', () => {

    test('cannot get servers if not authenticated', async () => {
        const { status, body } = await userService.getUserServers("");
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
    });

    test('can get servers if authenticated', async () => {
        let createdUser;
        let { status, body } = await userService.createUser(user);
        createdUser = body;

        ({ status, body } = await userService.getToken({username: user.username, password: user.password}));
        const token = body.access_token;

        ({ status, body } = await userService.getUserServers(token));

        expect(status).toBe(200);
        expect(body).toBeInstanceOf(Array);
        expect(body.length).toBe(0);
        await userService.deleteUser({ token });
    })

});
