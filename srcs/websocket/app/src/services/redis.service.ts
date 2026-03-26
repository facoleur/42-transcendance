import { Redis } from "ioredis";
import { channelService } from "./channel.service";
import { friendService } from "./friend.service";
import { messageService } from "./message.service";
import { serverService } from "./server.service";
import { userService } from "./user.service";
import { websocketRedisMessagesTotal } from "../metrics";
// import { serverService } from "./server.service";
// import { messageService } from "./message.service";
// import { channelService } from "./channel.service";

// export class RedisService {
//     public redis: Redis;
//     private events: string[];
// private handlers = {
//     "server:created": serverService.serverCreated,
//     "server:joined": serverService.serverJoined,
//     "message:created": messageService.messageCreated,
//     "channel:created": channelService.channelCreated
// }

//     constructor() {
//         this.redis = new Redis({ host: "redis" });
//     }

//     register() {
//         Object.keys(this.handlers).forEach((e) => {
//             this.redis.subscribe(e, (err, count) => {
//                 if (err)
//                     console.log(`[redis]: error subscribing to ${e}`);
//                 else
//                     console.log(`[redis]: subscribed to ${e} event: ${count}`);
//             });
//         });

// this.redis.on("connect", () => console.log("redis connected"));
// this.redis.on("ready", () => console.log("redis ready"));
// this.redis.on("reconnecting", () => console.log("redis reconnecting"));
// this.redis.on("error", (err) => console.log("redis error:", err.message));

// this.redis.on("message", (channel, message) => {
//     console.log("[event]:", channel);

//     const handler = this.handlers[channel];
//     if (handler)
//         handler(message);

// });
//     }
// }

const handlers = {
  "server:created": serverService.serverCreated,
  "server:joined": serverService.serverJoined,
  "server:left": serverService.serverLeft,
  "server:banned": serverService.serverBanned,
  "message:created": messageService.messageCreated,
  "channel:created": channelService.channelCreated,
  "user:channels": userService.onUserConnected,
  "friend:requests": friendService.onFriendRequestUpdated,
  "friend:updated": friendService.onFriendUpdated,
};

export const pub = new Redis({ host: "redis" });

export const sub = new Redis({ host: "redis" });

Object.keys(handlers).forEach((e) => {
  sub.subscribe(e, (err, count) => {
    if (err) console.log(`[redis]: error subscribing to ${e}`);
    else console.log(`[redis]: subscribed to ${e} event: ${count}`);
  });
});

pub.on("connect", () => console.log("redis pub connected"));
pub.on("ready", () => console.log("redis pub ready"));
pub.on("reconnecting", () => console.log("redis pub reconnecting"));
pub.on("error", (err) => console.log("redis error pub:", err.message));

sub.on("connect", () => console.log("redis sub connected"));
sub.on("ready", () => console.log("redis sub ready"));
sub.on("reconnecting", () => console.log("redis sub reconnecting"));
sub.on("error", (err) => console.log("redis error sub:", err.message));

sub.on("message", (channel, message) => {
  console.log("[event]:", channel);
  websocketRedisMessagesTotal.inc({ channel });

  const handler = handlers[channel];
  if (handler) handler(message);
});
