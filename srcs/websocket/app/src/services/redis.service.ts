import { Redis } from "ioredis";
import { REDIS_EVENTS } from "../events";
import { websocketRedisMessagesTotal } from "../metrics";
import { channelService } from "./channel.service";
import { friendService } from "./friend.service";
import { messageService } from "./message.service";
import { serverService } from "./server.service";
import { userService } from "./user.service";

const DEBUG = process.env.NODE_ENV !== "prod";

const handlers: Record<string, (message: string) => void> = {
  [REDIS_EVENTS.SERVER_CREATED]: serverService.serverCreated,
  [REDIS_EVENTS.SERVER_JOINED]: serverService.serverJoined,
  [REDIS_EVENTS.SERVER_LEFT]: serverService.serverLeft,
  [REDIS_EVENTS.SERVER_BANNED]: serverService.serverBanned,
  [REDIS_EVENTS.SERVER_DELETED]: serverService.serverDeleted,
  [REDIS_EVENTS.SERVER_UPDATED]: serverService.serverUpdated,
  [REDIS_EVENTS.MESSAGE_CREATED]: messageService.messageCreated,
  [REDIS_EVENTS.CHANNEL_CREATED]: channelService.channelCreated,
  [REDIS_EVENTS.CHANNEL_UPDATED]: channelService.channelUpdated,
  [REDIS_EVENTS.CHANNEL_DELETED]: channelService.channelDeleted,
  [REDIS_EVENTS.USER_CHANNELS]: userService.onUserConnected,
  [REDIS_EVENTS.FRIEND_REQUESTS]: friendService.onFriendRequestUpdated,
  [REDIS_EVENTS.FRIEND_UPDATED]: friendService.onFriendUpdated,
  [REDIS_EVENTS.MEMBER_PROMOTED]: serverService.memberPromoted,
};

export const pub = new Redis({ host: "redis" });
export const sub = new Redis({ host: "redis" });

Object.keys(handlers).forEach((e) => {
  sub.subscribe(e, (err, count) => {
    if (err) console.log(`[redis] error subscribing to ${e}`);
    else console.log(`[redis] subscribed to ${e} (total: ${count})`);
  });
});

pub.on("connect", () => console.log("[redis] pub connected"));
pub.on("ready", () => console.log("[redis] pub ready"));
pub.on("reconnecting", () => console.log("[redis] pub reconnecting"));
pub.on("error", (err) => console.log("[redis] pub error:", err.message));

sub.on("connect", () => console.log("[redis] sub connected"));
sub.on("ready", () => console.log("[redis] sub ready"));
sub.on("reconnecting", () => console.log("[redis] sub reconnecting"));
sub.on("error", (err) => console.log("[redis] sub error:", err.message));

sub.on("message", (channel, message) => {
  websocketRedisMessagesTotal.inc({ channel });

  if (DEBUG) {
    try {
      console.log(`[redis->ws] ${channel}`, JSON.parse(message));
    } catch {
      console.log(`[redis->ws] ${channel}`, message);
    }
  }

  const handler = handlers[channel];
  if (handler) handler(message);
  else if (DEBUG)
    console.warn(`[redis->ws] no handler for channel: ${channel}`);
});
