# Messages — Backend & Websocket Missing Pieces

What needs to be fixed before channel messages work end-to-end.

---

## Backend

### 1. `GET /api/messages` ignores `channelId`

The frontend calls `/api/messages?channelId=xxx`. The handler only passes `userId` to the service — `channelId` is silently dropped. The response contains all messages by the user across all channels.

**Files:** `message.handler.ts`, `message.service.ts`, `message.repo.ts`, `message.schema.ts`

**Fix:** Parse `channelId` from querystring, pass it through to the repo, filter with `WHERE channelId = ?`.

---

### 2. `user` not included in message responses

Both `GET /api/messages` and `POST /api/messages` return raw Prisma rows with only `userId`. The frontend needs the author's username and avatar to display messages.

**Files:** `message.repo.ts`

**Fix:** Add `include: { user: true }` to both `findMany` and `create` calls.

---

### 3. Redis publish has no author info

Because `createMessage` doesn't include `user`, the message published to Redis (`message:created`) also lacks author info. The websocket forwards it as-is, so real-time messages arrive without an author name.

**Fix:** Covered by fix #2 — `include: { user: true }` on `createMessage` fixes the Redis payload too.

---

## Websocket

### 4. No `join_room` / `leave_room` handlers

The frontend emits `join_room` and `leave_room` on mount/unmount of any chat view. The websocket server has no listeners for these events — they are silently ignored, so clients never subscribe to channel rooms.

**File:** `srcs/websocket/app/src/server.ts`

**Fix:**

```ts
socket.on("join_room", ({ room }: { room: string }) => socket.join(room));
socket.on("leave_room", ({ room }: { room: string }) => socket.leave(room));
```

---

### 5. `messageCreated` emits to the wrong room

`messageService.messageCreated` loops over server rooms and emits `message:created` to `room.id` (which is a **serverId**). The frontend joins `channel:${channelId}` rooms, so no client ever receives the broadcast.

**File:** `srcs/websocket/app/src/services/message.service.ts`

**Fix:** Emit directly to the channel room:

```ts
io.to(`channel:${msg.channelId}`).emit("message:created", msg);
```

---

## Summary

| File                           | Change                                                               |
| ------------------------------ | -------------------------------------------------------------------- |
| `backend/message.handler.ts`   | Read `channelId` from querystring                                    |
| `backend/message.service.ts`   | Pass `channelId` through                                             |
| `backend/message.repo.ts`      | Filter by `channelId`, add `include: { user: true }` on get & create |
| `backend/message.schema.ts`    | Add querystring schema for `getMessages`                             |
| `websocket/server.ts`          | Add `join_room` / `leave_room` handlers                              |
| `websocket/message.service.ts` | Emit to `channel:${msg.channelId}` instead of `room.id`              |

---

## Frontend (also needs fixing, blocked by the above)

Once the backend is fixed:

- `use-channel-messages.ts`: `sendMessage` must use `api.post('/messages', { text, channelId })` instead of `socket.send("message:send", ...)`
- `use-channel-messages.ts`: listen for `message:created` not `message:new`
- `services/queries/messages.ts`: map API response fields (`text` → `content`, `user.username` → `author`)
