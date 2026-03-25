import Redis from "ioredis";
import { userService } from "./services/user.service";

export const pub = new Redis({ host: "redis" });
export const sub = new Redis({ host: "redis" });

sub.subscribe("user:getChannels", (err, count) => {
    if (err)
        console.log(`[redis]: error subscribing to user:getChannels`);
    else
        console.log(`[redis]: subscribed to user:getChannel event: ${count}`);
});

pub.on("connect", () => console.log("redis connected"));
pub.on("ready", () => console.log("redis ready"));
pub.on("reconnecting", () => console.log("redis reconnecting"));
pub.on("error", (err) => console.log("redis error:", err.message));


sub.on("connect", () => console.log("redis connected"));
sub.on("ready", () => console.log("redis ready"));
sub.on("reconnecting", () => console.log("redis reconnecting"));
sub.on("error", (err) => console.log("redis error:", err.message));

sub.on("message", async (_, message) => {
    const { userId } = JSON.parse(message);
    const [channels, servers] = await Promise.all([
        userService.getUserChannels({ userId }),
        userService.getUserServers({ userId }),
    ]);
    const serverIds = servers.map((s: { id: string }) => s.id);

    await pub.publish("user:channels", JSON.stringify({ userId, channels, serverIds }));
})
