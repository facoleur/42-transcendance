import { Redis } from "ioredis";
import { serverService } from "./server.service";
import { messageService } from "./message.service";
import { channelService } from "./channel.service";

export class RedisService {
    private redis: Redis;
    private events: string[];

    constructor() {
        this.redis = new Redis({ host: "redis" });
        this.events = [
            "init",
            "message:created",
            "server:created",
            "server:joined",
            "channel:created"
        ];
    }

    register() {
        this.events.forEach((e) => {
            this.redis.subscribe(e, (err, count) => {
                if (err)
                    console.log(`[redis]: error subscribing to ${e}`);
                else
                    console.log(`[redis]: subscribed to ${e} event: ${count}`);
            });
        });

        this.redis.on("connect", () => console.log("redis connected"));
        this.redis.on("ready", () => console.log("redis ready"));
        this.redis.on("reconnecting", () => console.log("redis reconnecting"));
        this.redis.on("error", (err) => console.log("redis error:", err.message));

        this.redis.on("message", (channel, message) => {
            console.log("[event]:", channel);

            if (channel === "init") {
                //
            } else if (channel === 'server:created')
                serverService.serverCreated(message);              
            else if (channel === 'server:joined')
                serverService.serverJoined(message);
            else if (channel === 'message:created')
                messageService.messageCreated(message);
            else if (channel === 'channel:created')
                channelService.channelCreated(message);
        });
    }
}
