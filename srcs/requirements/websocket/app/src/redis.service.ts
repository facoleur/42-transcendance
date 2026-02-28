import { Redis } from 'ioredis';
import { io, rooms } from './server';
import { channelHandler } from './handlers/channel.handler';
import { messageHandler } from './handlers/message.handler';
import { requestHandler } from './handlers/request.handler';


export class RedisService {

    private redis: Redis;
    private events: string[];

    constructor() {
        this.redis = new Redis({ host: "redis" });
        this.events = [
            "init",
            "/api/channels/create",
            "/api/messages/create",
            "/api/requests/create",
        ]
    }

    register() {

        this.events.forEach(e => {
            this.redis.subscribe(e, (err, count) => {
                if (err)
                    console.log(`[socket-redis-server]: error subscribing to ${e}`);
                else
                    console.log(`[socket-redis-server]: subscribed to ${e} event: `, count);
            })
        });

        this.redis.on("connect", () => console.log("redis connected"));
        this.redis.on("ready", () => console.log("redis ready"));
        this.redis.on("reconnecting", () => console.log("redis reconnecting"));
        this.redis.on("error", (err) => console.log("redis error:", err.message));

        this.redis.on("message", (channel, message) => {
            console.log("Got message from channel: ", channel);
            console.log("Message: ", message);
        });

        this.redis.on("message", (channel, message) => {

            console.log("Got message from channel: ", channel);
            
            if (channel === "init") {
                const m = JSON.parse(message);
                console.log("Message: ", m);
               
                for (const ch of m) {
                    const users = ch.serverId 
                        ? ch.server.users.map(u => u.id) 
                        : ch.users.map(u => u.id);
                    rooms[ch.id] = { id: ch.id, users: users };

                    io.sockets.sockets.forEach((s: any) => {
                        if (users.includes(s.user.id)) {
                            s.join(ch.id);
                            console.log(`Socket ${s.user.id} joined room ${ch.id}`);
                        }
                    });
                }
                
                console.log("rooms: ", rooms);
            } else if (channel === "/api/channels/create") {
                channelHandler.onChannelCreate(channel, message);        
            } else if (channel === "/api/messages/create") {
                messageHandler.onMessageCreate(channel, message);
            } else if (channel === "/api/requests/create") {
                requestHandler.onRequestCreate(message);
            }
        });

    }
}

