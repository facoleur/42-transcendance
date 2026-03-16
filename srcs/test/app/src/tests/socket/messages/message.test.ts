import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { io } from "socket.io-client"
import { userService, type User } from "../../../services/user.service.js";
import { channelService, type Channel } from "../../../services/channel.service.js";
import { messageService, type Message } from "../../../services/message.service.js";
import { requestService, type Request } from "../../../services/request.service.js";


describe('2 users can send dm', () => {

    let createdUsers: User[] = [];
    // let createdServers: Server[] = [];
    let createdChannels: Channel[] = [];
    let createdMessages: Message[] = [];
    let createdRequests: Request[] = [];

    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 3; i++) {
            ({ status, body, token } = await userService.createUser({ username: `chi${i}${Date.now()}`}));
            createdUsers.push({...body, token});
        }
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const third_user = createdUsers[2];

        expect(first_user).toBeDefined();
        expect(second_user).toBeDefined();
        expect(third_user).toBeDefined();
        if (first_user && second_user && third_user) {
            ({ status, body } = await requestService.createRequest({
                token: first_user.token,
                receiverId: second_user.id,
            }));
            console.log("red:", second_user);
            createdRequests.push({...body, token: first_user.token});
            expect(status).toBe(200);
            expect(body.status).toMatch("pending");
            const request = createdRequests[0];
            if (request) {
                ({ status, body } = await requestService.updateRequest({
                    token: second_user.token,
                    requestId: request.id,
                    status: "accepted",
                }));
                expect(status).toBe(200);
                expect(body.message).toMatch('OK');

                ({ status, body } = await channelService.getChannels({
                    token: first_user.token,
                }));
                expect(status).toBe(200);
                expect(body.length).toEqual(1);
                expect(body[0].type).toMatch("dm");
                createdChannels.push({...body[0], token: first_user.token});
            
            }
        }
    });

    test("user can connect to socket", async () => {
        const first_user = createdUsers[0];
        const second_user = createdUsers[1];
        const channel = createdChannels[0];
        expect(first_user).toBeDefined();
        expect(second_user).toBeDefined();
        expect(channel).toBeDefined();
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

            console.log("msg1: ", msg1);
            expect(msg1).toEqual(body);
            expect(msg2).toEqual(body);
            

            socket1.close();
            socket2.close();
        }
    });

    afterEach(async () => {
        await channelService.cleanUp({ createdUsers, createdServers:[], createdChannels, createdMessages });
        createdUsers = [];
        createdChannels = [];
        createdMessages = [];
    })

});

