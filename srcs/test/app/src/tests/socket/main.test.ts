import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { io } from "socket.io-client"
import { userService, type User } from "../../services/user.service.js";
import { serverService, type Server } from "../../services/server.service.js";
import { channelService, type Channel } from "../../services/channel.service.js";
import { messageService, type Message } from "../../services/message.service.js";

describe('can connect', () => {

    let createdUsers: User[] = [];
    let createdServers: Server[] = [];
    let createdChannels: Channel[] = [];
    let createdMessages: Message[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser({ username: `chi${i}${Date.now()}`}));
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        if (first_user && second_user) {
            ({ status, body } = await serverService.createServer({
                token: first_user.token,
                name: `socketserver${Date.now()}`
            }));
            createdServers.push({...body, token: first_user.token});
            expect(status).toBe(200);
            const server = createdServers[0];
            if (server) {
                ({ status, body } = await serverService.joinServer({
                    token: second_user.token,
                    serverId: server.id
                }));
                expect(status).toBe(200);
                ({ status, body } = await serverService.getServerUsers({
                    token: first_user.token,
                    serverId: server.id
                }));
                expect(status).toBe(200);
                expect(body.length).toEqual(2);
                ({ status, body } = await serverService.createServerChannel({
                    token: first_user.token,
                    serverId: server.id,
                    name: "socketChannel",
                    type: "text"
                }));
                createdChannels.push({...body, token: first_user.token});
                expect(status).toBe(200);
                ({ status, body } = await channelService.getChannelUsers({
                    token: first_user.token,
                    channelId: body.id
                }));
                expect(status).toBe(200);
                expect(body).toBeInstanceOf(Array);
                expect(body.length).toEqual(2);
            }
        }
    });

    test("user can connect to socket", async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const channel = createdChannels[0];
        if (first_user && second_user && channel) {
            const socket1 = io("http://localhost", {
                transports: ["websocket"],
                auth: { token: first_user.token }
            });
            const socket2 = io("http://localhost", {
                transports: ["websocket"],
                auth: { token: second_user.token }
            });
            await Promise.all([
                new Promise<void>((resolve, reject) => {
                    socket1.once("connect", () => {
                        console.log("connected first user:", socket1.id);
                        resolve();
                    });
                    socket1.once("connect_error", (err) => {
                        console.log("connection error first user:", err.message);
                        reject(err);
                    });
                }),
                new Promise<void>((resolve, reject) => {
                    socket2.once("connect", () => {
                        console.log("connected second user:", socket2.id);
                        resolve();
                    });
                    socket2.once("connect_error", (err) => {
                        console.log("connection error second user:", err.message);
                        reject(err);
                    });
                }),
            ]);

            const client1Received = new Promise<any>((resolve) => {
                socket1.once("message:created", (msg) => {
                    console.log("client one received message created");
                    resolve(msg)}
                );
            });
            const client2Received = new Promise<any>((resolve) => {
                socket2.once("message:created", (msg) => resolve(msg));
            });

            ({ status, body } = await messageService.createMessage({
                token: first_user.token,
                text: "hey you",
                channelId: channel.id
            }));
            createdMessages.push({...body, token: first_user.token});

            const [msg1, msg2] = await Promise.all([client1Received, client2Received]);

            expect(msg1).toEqual(body);
            expect(msg2).toEqual(body);

            console.log("body message: ", body);

            socket1.close();
            socket2.close();
        }
    });

    afterEach(async () => {
        await channelService.cleanUp({ createdUsers, createdServers, createdChannels, createdMessages });
        createdUsers = [];
        createdServers = [];
        createdChannels = [];
        createdMessages = [];
    })

});




// import { io as Client } from "socket.io-client";

// const socket = Client("http://localhost:3001", { transports: ["websocket"] });
// socket.on("connect", () => console.log("connected", socket.id));
// socket.on("connect_error", (err) => console.error(err));