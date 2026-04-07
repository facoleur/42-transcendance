export const REDIS_EVENTS = {
  SERVER_CREATED: "server:created",
  SERVER_JOINED: "server:joined",
  SERVER_LEFT: "server:left",
  SERVER_BANNED: "server:banned",
  SERVER_DELETED: "server:deleted",
  SERVER_UPDATED: "server:updated",
  MESSAGE_CREATED: "message:created",
  CHANNEL_CREATED: "channel:created",
  CHANNEL_UPDATED: "channel:updated",
  CHANNEL_DELETED: "channel:deleted",
  USER_CHANNELS: "user:channels",
  FRIEND_REQUESTS: "friend:requests",
  FRIEND_UPDATED: "friend:updated",
  MEMBER_PROMOTED: "member:promoted",
} as const;

export const SOCKET_EVENTS = {
  // Server membership
  MEMBER_JOINED: "member:joined",
  MEMBER_LEFT: "member:left",
  MEMBER_BANNED: "member:banned",
  MEMBER_PROMOTED: "member:promoted",
  SERVER_ADDED: "server:added",
  SERVER_REMOVED: "server:removed",
  SERVER_UPDATED: "server:updated",
  SERVER_DELETED: "server:deleted",

  // Channels
  CHANNEL_CREATED: "channel:created",
  CHANNEL_UPDATED: "channel:updated",
  CHANNEL_DELETED: "channel:deleted",

  // Messages
  MESSAGE_CREATED: "message:created",

  // Presence
  USER_ONLINE: "user:online",
  USER_OFFLINE: "user:offline",

  // Friends
  FRIEND_REQUESTS: "friend:requests",
  FRIEND_UPDATED: "friend:updated",

  // DMs
  DM_CREATED: "dm:created",

  // Voice
  VOICE_JOIN: "voice:join",
  VOICE_LEAVE: "voice:leave",
} as const;

export const CLIENT_EVENTS = {
  SERVER_JOIN: "server:join",
  SERVER_LEAVE: "server:leave",
  VOICE_JOIN: "voice:join",
  VOICE_LEAVE: "voice:leave",
  PRESENCE_GET: "presence:get",
} as const;
