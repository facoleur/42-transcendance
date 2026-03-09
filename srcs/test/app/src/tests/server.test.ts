import { describe, test, expect, afterEach } from 'vitest'
import { userService } from '../services/user.service.js';
import { serverService } from '../services/server.service.js';


describe('GET /api/servers', () => {
  
    let createdUser: { id: string };
    let token: string;
    let status, body;

    test('cannot get servers if not authenticated', async () => {
        const { status, body } = await serverService.getServers("");
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
    });

    test('can get servers if authenticated', async () => {        
        ({ status, body, token } = await userService.createUser());
        createdUser = { ...body };
        ({ status, body } = await serverService.getServers(token));
        expect(status).toBe(200);
        expect(body).toBeInstanceOf(Array);
    });

    test.todo('cannot get servers in user was banned');

    afterEach(async () => {
        if (createdUser?.id) 
            await userService.deleteUser({ token });
    })

});

describe('POST /api/servers', () => {

    let createdUser: { id: string; username: string };
    let createdServer1: { id: string; name: string }, createdServer2: { id: string; name: string };
    let status, body, token: string;
 
    test('cannot create server if not authenticated', async () => {
        const { status, body } = await serverService.createServer({
            token: "",
            name: "My server"
        });
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized");
    });

    test('can create server if authenticated', async () => {

        ({ status, body, token } = await userService.createUser());
        createdUser = { ...body };
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `My server1 ${Date.now()}`
        }));
        createdServer1 = { ...body };
        expect(status).toBe(200);
       
    });

    test('cannot create server with same name', async () => {
      
        ({ status, body, token } = await userService.createUser());
        createdUser = { ...body };
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `My server1 ${Date.now()}`
        }));
        createdServer1 = { ...body };
        expect(status).toBe(200);
        ({ status, body } = await serverService.createServer({
            token: token,
            name: body.name
        }));
        createdServer2 = { ...body };
        expect(status).toBe(409);
        expect(body.message).toBe("Server name already exists");
      
    });

    test('cannot create server without a name', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = { ...body };
        ({ status, body } = await serverService.createServer({
            token: token,
            name: "",
        }));
        createdServer1 = { ...body };
        expect(status).toBe(400);
        expect(body.message).toMatch("Server name required");

    });

    afterEach(async () => {
        if (createdServer1?.id) {
            await serverService.deleteServer({
                token: token,
                serverId: createdServer1.id
            });
        }
        if (createdServer2?.id) {
            await serverService.deleteServer({
                token: token,
                serverId: createdServer2.id
            });
        }

        if (createdUser?.id) {
            await userService.deleteUser({ token });
        }
        
    })
});

describe('GET /api/servers/:serverId', () => {

    let status, body, token: string;
    let createdUser: { id: string };
    let createdServer: { id: string, name: string };

    test("cannot get server if not authenticated", async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = {...body};
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `server${Date.now()}`
        }));
        createdServer = {...body};
        ({ status, body } = await serverService.getServer({ token: "", serverId: createdServer.id }));
        expect(status).toBe(401);
        expect(body.message).toBe("Unauthorized")
    });

    test("can get server if authenticated", async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = {...body};
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `server${Date.now()}`
        }));
        createdServer = {...body};
        ({ status, body } = await serverService.getServer({ token: token, serverId: createdServer.id }));
        expect(status).toBe(200);
        expect(body.name).toBe(createdServer.name);
        expect(body.id).toBe(createdServer.id);

    });

    afterEach(async () => {
        if (createdServer?.id) 
            await serverService.deleteServer({ token, serverId: createdServer.id });
        if (createdUser?.id) 
            await userService.deleteUser({ token })
    });

});

describe('PATCH /api/servers/:serverId', () => {
    let createdUser: { id: string };
    let createdServers: { id: string; name: string }[] = [];
    let body, status, token: string;

    test('cannot update server if not authenticated', async () => {
        ({ status, body, token} = await userService.createUser());
        createdUser = {...body};
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `server${Date.now()}`
        }));
        createdServers.push({...body});
        ({ status, body } = await serverService.updateServer({
            token: "",
            serverId: body.id,
            name: body.name + "updated"
        }));
        expect(status).toBe(401);
        expect(body.message).toMatch("Unauthorized");
    });

    test('can update server if authenticated', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = { ...body };
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `server1`
        }));
        createdServers.push({...body});
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body.name).toMatch("server1");
        ({ status, body } = await serverService.updateServer({
            token: token,
            serverId: body.id,
            name: body.name + "updated"
        }));
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body.name).toMatch("server1updated");
    });

    test("cannot update server if name is empty", async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = { ...body };
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `server1`
        }));
        createdServers.push({...body});
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body.name).toMatch("server1");
        ({ status, body } = await serverService.updateServer({
            token: token,
            serverId: body.id,
            name: ""
        }));
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body.name).toMatch("server1");
    });

    test("cannot update server if name already exists", async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = { ...body };
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `server1`
        }));
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body.name).toMatch("server1");
        createdServers.push({...body});

        ({ status, body } = await serverService.createServer({
            token: token,
            name: `server2`
        }));        
        createdServers.push({...body});
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body.name).toMatch("server2");

        ({ status, body } = await serverService.updateServer({
            token: token,
            serverId: body.id,
            name: "server1"
        }));
        expect(status).toBe(409);
        expect(body).toHaveProperty('message');
        expect(body.message).toMatch("Server name already exists");
    });

    test.todo('owner can update server', async () => {
    
    });

    test.todo('admin can update server', async () => {
        //
    });

    test.todo('member cannot update server', async () => {
        //
    });

    afterEach(async () => {
        for (const server of createdServers) {
            if (server?.id) 
                await serverService.deleteServer({ token, serverId: server.id });
            
        }
        createdServers = [];
        if (createdUser?.id) 
            await userService.deleteUser({ token })
    });
});


describe('DELETE /api/servers/:serverId', () => {

    let createdUser: { id: string };
    let createdServer: { id: string; name: string };
    let body, status, token: string;
    test('cannot delete a server if not authenticated', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = { ...body };
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `server1`
        }));
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body.name).toMatch("server1");
        createdServer = {...body};

        ({ status, body } = await serverService.deleteServer({ 
            token: "", 
            serverId: createdServer.id
        }));
        expect(status).toBe(401);
        expect(body.message).toMatch("Unauthorized");
    });

    test('can delete server if authenticated', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = { ...body };
        ({ status, body } = await serverService.createServer({
            token: token,
            name: `server1`
        }));
        expect(status).toBe(200);
        expect(body).toHaveProperty('id');
        expect(body.name).toMatch("server1");
        // createdServer = {...body};

        ({ status, body } = await serverService.deleteServer({ 
            token: token, 
            serverId: body.id
        }));
        expect(status).toBe(200);
        expect(body.name).toMatch("server1");
        
        ({ status, body } = await serverService.getServer({ 
            token: token, 
            serverId: createdServer.id
        }));

        expect(body).toEqual({});
    });

    test.todo('cannot delete server if admin', async () => {
            ///
    });

    test.todo('cannot delete server if member', async () => {
            ///
    });

    afterEach(async () => {
        if (createdServer?.id)
            await serverService.deleteServer({ token, serverId: createdServer.id});
        if (createdUser?.id)
            await userService.deleteUser({ token })
    })
});

describe("GET / api/servers/:serverId/users", () => {
    let createdUser: {id: string};
    let createdServer: {id: string};
    let status, body, token: string;

    test('cannot get server users if not authenticated', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = ({...body});
        ({ status, body } = await serverService.createServer({
            token: token,
            name: "server"
        })); 
        createdServer = ({...body});
        ({ status, body } = await serverService.getServerUsers({ token: "", serverId: body.id }));
        expect(status).toBe(401);
        expect(body.message).toMatch("Unauthorized");
    });

    test('can get server users if authenticated', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUser = ({...body});
        ({ status, body } = await serverService.createServer({
            token: token,
            name: "server"
        })); 
        createdServer = ({...body});
        ({ status, body } = await serverService.getServerUsers({ token: token, serverId: body.id }));
        expect(status).toBe(200);
        expect(body).toBeInstanceOf(Array);
    });

    afterEach(async () => {
        if (createdServer?.id)
            await serverService.deleteServer({ token, serverId: createdServer.id });
        if (createdUser?.id)
            await userService.deleteUser({ token });
    })
})

describe("POST /api/servers/:serverId/users", () => {
    let createdServers: { id: string; name: string, token: string }[] = [];
    let createdUsers: { id: string, token: string }[] = [];
    let status, body, token: string;

    test('can join server', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({ ...body, token });
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({ ...body, token });

        const main_user = createdUsers[0];
        if (main_user) {
            ({ status, body } = await serverService.createServer({
                token: main_user.token,
                name: `server${Date.now()}`
            }));
            createdServers.push({...body, token: main_user.token});

            ({ status, body } = await serverService.getServerUsers({ token: main_user.token, serverId: body.id}));
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(1);

        }
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (second_user && server) {
            ({ status, body } = await serverService.joinServer({ token: second_user.token, serverId: server.id }));
            ({ status, body } = await serverService.getServerUsers({ token: second_user.token, serverId: server.id}));
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(2);
        }
       
    });

    test.todo('cannot join server if banned');

    afterEach(async () => {
        await serverService.cleanUp({
            createdServers,
            createdUsers
        })
        createdServers = [];
        createdUsers = [];
    });

});


describe('DELETE /api/servers/:serverId/users/me', () => {
    let createdUsers: { id: string, token: string }[] = [];
    let createdServers: { id: string, name: string, token: string }[] = [];
    let status, body, token;

    test('can leave server', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});

        const main_user = createdUsers[0];
        if (main_user) {
            ({ status, body } = await serverService.createServer({
                token: main_user.token,
                name: "serverleave",
            }));
            createdServers.push({...body, token: main_user.token});
            ({ status, body } = await serverService.getServerUsers({
                token: main_user.token,
                serverId: body.id
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(1);
            expect(body[0].id).toMatch(main_user.id);
        }
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (second_user && server) {
            /// joining
            ({ status, body } = await serverService.joinServer({
                token: second_user.token,
                serverId: server.id
            }));
            ({ status, body } = await serverService.getServerUsers({
                token: second_user.token,
                serverId: body.id
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(2);

            /// leaving
            ({ status, body } = await serverService.leaveServer({
                token: second_user.token,
                serverId: server.id,
            }));
            expect(status).toBe(200);
             ({ status, body } = await serverService.getServerUsers({
                token: second_user.token,
                serverId: body.id
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(1);
            if (main_user)
                expect(body[0].id).toMatch(main_user.id);
        }
    })

    afterEach(async () => {
        await serverService.cleanUp({
            createdServers,
            createdUsers
        });
        createdServers = [];
        createdUsers = [];
    });
});


describe('DELETE /api/servers/:serverId/users/:targetUserId', () => {
    let createdUsers: { id: string, token: string }[] = [];
    let createdServers: { id: string, name: string, token: string }[] = [];
    let status, body, token;

    test('can kick a user from server', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});

        const main_user = createdUsers[0];
        if (main_user) {
            ({ status, body } = await serverService.createServer({
                token: main_user.token,
                name: "serverleave",
            }));
            createdServers.push({...body, token: main_user.token});
            ({ status, body } = await serverService.getServerUsers({
                token: main_user.token,
                serverId: body.id
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(1);
            expect(body[0].id).toMatch(main_user.id);
        }
        const second_user = createdUsers[1];
        const server = createdServers[0];
        if (second_user && server && main_user) {
            /// joining
            ({ status, body } = await serverService.joinServer({
                token: second_user.token,
                serverId: server.id
            }));
            ({ status, body } = await serverService.getServerUsers({
                token: second_user.token,
                serverId: body.id
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(2);

            /// leaving
            ({ status, body } = await serverService.kickServer({
                token: main_user.token,
                serverId: server.id,
                targetUserId: second_user.id
            }));
           
            expect(status).toBe(200);
             ({ status, body } = await serverService.getServerUsers({
                token: main_user.token,
                serverId: body.id
            }));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toEqual(1);
            expect(body[0].id).toMatch(main_user.id);
        }
    });

    test.todo('cannot kick yourself'); ///
    test.todo('cannot kick if not owner'); ///


    afterEach(async () => {
        await serverService.cleanUp({
            createdServers,
            createdUsers
        });
        createdServers = [];
        createdUsers = [];
    });
});


describe('POST /api/servers/:serverId/bans', () => {
    let createdUsers: { id: string, token: string }[] = [];
    let createdServers: { id: string, name: string, token: string }[] = [];
    let status, body, token;

    test('cannot ban user if not authenticated', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});
        
        const main_user = createdUsers[0];
        const second_user = createdUsers[1];
        
        if (main_user) {
            ({ status, body } = await serverService.createServer({
                token: main_user.token,
                name: "serverban"
            }));
            createdServers.push({...body, token: main_user.token});
            const server = createdServers[0];
            if (second_user && server) {
                ({ status, body } = await serverService.joinServer({
                    token: second_user.token,
                    serverId: server.id
                }));
                ({ status, body } = await serverService.getServerUsers({
                    token: main_user.token,
                    serverId: server.id
                }));
                expect(status).toBe(200);
                expect(body).toBeInstanceOf(Array);
                expect(body.length).toEqual(2);

                /// ban

                ({ status, body } = await serverService.banServer({
                    token: "",
                    serverId: server.id,
                    targetUserId: second_user.id
                }));
                expect(status).toBe(401);
                expect(body.message).toMatch("Unauthorized");
            }
        }


    });
    test.todo('cannot ban user if not permitted', async () => {

    });

    test.todo('cannot ban self', async () => {

    });

    test('can ban if owner(permitted)', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body, token});
        
        const main_user = createdUsers[0];
        const second_user = createdUsers[1];
        
        if (main_user) {
            ({ status, body } = await serverService.createServer({
                token: main_user.token,
                name: "serverban"
            }));
            createdServers.push({...body, token: main_user.token});
            const server = createdServers[0];
            if (second_user && server) {
                ({ status, body } = await serverService.joinServer({
                    token: second_user.token,
                    serverId: server.id
                }));
                ({ status, body } = await serverService.getServerUsers({
                    token: main_user.token,
                    serverId: server.id
                }));
                expect(status).toBe(200);
                expect(body).toBeInstanceOf(Array);
                expect(body.length).toEqual(2);

                /// ban

                ({ status, body } = await serverService.banServer({
                    token: main_user.token,
                    serverId: server.id,
                    targetUserId: second_user.id
                }));
                expect(status).toBe(200);
                ({ status, body } = await serverService.getServerUsers({
                    token: main_user.token,
                    serverId: server.id
                }));
                expect(status).toBe(200);
                expect(body).toBeInstanceOf(Array);
                expect(body.length).toEqual(1);
            }
        }
    });

    afterEach(async () => {
        await serverService.cleanUp({
            createdServers,
            createdUsers
        });
        createdServers = [];
        createdUsers = [];
    });
});


describe('GET /api/servers/:serverId/channels', () => {
    let createdUsers: { id: string, token: string }[] = [];
    let createdServers: { id: string, name: string, token: string }[] = [];
    let status, body, token: string;

    test('cannot get server channels if not authenticated', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body});
        ({ status, body } = await serverService.createServer({
            token: token,
            name: "serverchan"
        }));
        createdServers.push({...body, token: token});
        const server = createdServers[0];
        if (server) {
            ({ status, body } = await serverService.getServerChannels({
                token: "",
                serverId: server.id
            }));
            expect(status).toBe(401);
            expect(body.message).toMatch("Unauthorized");
        }
    });
    test('cannot get server channels if user in server', async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser());
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            for (const i of createdUsers) {
                ({ status, body } = await serverService.createServer({
                    token: i.token,
                    name: i.id
                }));
                createdServers.push({...body, token: i.token});
            }
            ({ status, body} = await serverService.getServers(first_user.token));
            expect(status).toBe(200);
            expect(body).toBeInstanceOf(Array);
            expect(body.length).toBeGreaterThan(1);
            const first_server = createdServers[0];
            const second_server = createdServers[1];
            if (first_server && second_server) {
                ({ status, body } = await serverService.getServerChannels({
                    token: first_user.token,
                    serverId: first_server.id
                }));
                expect(status).toBe(200);
                expect(body).toBeInstanceOf(Array);

                ({ status, body } = await serverService.getServerChannels({
                    token: first_user.token,
                    serverId: second_server.id
                }));
                expect(status).toBe(403);
                expect(body.message).toMatch("Forbidden");

                ({ status, body } = await serverService.getServerChannels({
                    token: second_user.token,
                    serverId: second_server.id
                }));
                expect(status).toBe(200);
                expect(body).toBeInstanceOf(Array);
            } 
        }
    });

    afterEach(async () => {
        await serverService.cleanUp({
            createdServers,
            createdUsers
        });
        createdServers = [];
        createdUsers = [];
    });
});

describe('POST /api/servers/:serverId/channels', () => {
    let createdUsers: { id: string, token: string }[] = [];
    let createdServers: { id: string, name: string, token: string }[] = [];
    let status, body, token: string;

    test.todo('cannot create a server channel if not authenticated');
    test.todo('cannot create a server channel if user is not owner');
    test('can create server channel', async () => {
        ({ status, body, token } = await userService.createUser());
        createdUsers.push({...body});
        ({ status, body } = await serverService.createServer({
            token: token,
            name: "serverchannel",
        }));
        createdServers.push({...body, token});
        ({ status, body } = await serverService.createServerChannel({
            token: token,
            serverId: body.id,
            name: "serverChannelName",
            type: "text"
        }));
        // console.log("server create channel body: ", body);
        expect(status).toBe(200);
        

    });
    test.todo('cannot create duplicate channel name in same server');
    
    afterEach(async () => {
        await serverService.cleanUp({
            createdServers,
            createdUsers
        });
        createdServers = [];
        createdUsers = [];
    });
})




