import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { io } from "socket.io-client"
import { userService, type User } from "../../services/user.service.js";

describe('can connect', () => {

    let createdUsers: User[] = [];
    let status, body, token: string;

    beforeEach(async () => {
        for (let i = 0; i < 2; i++) {
            ({ status, body, token } = await userService.createUser({ username: `chi${i}`}));
            createdUsers.push({...body, token});
        }
    }, 60000);

    test("users can connect to socket in parallel", async () => {
        const sockets = await Promise.all(
            createdUsers.map((user) => {
            const socket = io("http://localhost", {
                transports: ["websocket"],
                auth: { token: user.token },
            });

            return new Promise<typeof socket>((resolve, reject) => {
                socket.once("connect", () => resolve(socket));
                socket.once("connect_error", reject);
            });
            })
        );

        // Verify all connected
        sockets.forEach((socket, i) => {
            expect(socket.connected).toBe(true);
            console.log(`User ${createdUsers[i]!.username} connected: ${socket.id}`);
        });

        // Close all sockets
        sockets.forEach((socket) => socket.close());
    });

    afterEach(async () => {
        await userService.cleanUp({ createdUsers });
        createdUsers = [];
      
    })

});




// import { io as Client } from "socket.io-client";

// const socket = Client("http://localhost:3001", { transports: ["websocket"] });
// socket.on("connect", () => console.log("connected", socket.id));
// socket.on("connect_error", (err) => console.error(err));