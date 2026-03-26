import { Redis } from "ioredis";
import { websocketRedisMessagesTotal } from "../metrics";
import { channelService } from "./channel.service";
import { friendService } from "./friend.service";
import { messageService } from "./message.service";
import { serverService } from "./server.service";
import { userService } from "./user.service";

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
  websocketRedisMessagesTotal.inc({ channel });

  const handler = handlers[channel];
  if (handler) handler(message);
});
