# Testing Frontend Socket Bindings

Concrete steps to verify the WebSocket real-time flow using two accounts DMing each other.

---

## Prerequisites

Stack running:

```bash
cd srcs
docker compose up --build
```

Two accounts created in Keycloak admin at `http://localhost/admin` → Realm `concord` → Users.

---

## Step-by-step: DM between 2 accounts

### 1. Open two browser contexts

Use two **separate** browser profiles or one normal + one incognito window so they have independent sessions.

- **Window A** → login as `user_a`
- **Window B** → login as `user_b`

Both should redirect to `http://localhost/channels/me` after login.

---

### 2. Verify socket connection (both windows)

Open DevTools → **Network** → filter by `socket.io` or `WS`.

You should see a WebSocket connection with status `101 Switching Protocols` like:

```
ws://localhost/socket.io/?EIO=4&transport=websocket
```

If missing or stuck in polling, check:

```bash
docker logs websocket
# Expected lines:
# redis connected
# redis ready
# io.use: { id: '...', name: 'user_a' }   ← socket auth passed
# socket <userId> joined room <roomId>
```

---

### 3. Add each other as friends

In **Window A** (`user_a`):

- Go to **Friends** → **Add Friend** → enter `user_b`'s username
- Send the request

In **Window B** (`user_b`):

- Go to **Pending Requests** → accept the request from `user_a`

Both should now appear in each other's friend list.

---

### 4. Open the DM conversation

In **Window A**: click `user_b` in the friends list → opens `/channels/me/<dmId>`.

In **Window B**: same — open the DM with `user_a`.

---

### 5. Send a message

In **Window A**, type a message and send.

**Expected:** message appears instantly in **Window B** without page refresh.

**What to observe in DevTools → Network → WS frames:**

Window A (sender) — outgoing frame:

```json
["message:send", { "recipientId": "<user_b_id>", "content": "hello" }]
```

Window B (receiver) — incoming frame:

```json
["message:new", {"id": "...", "content": "hello", "senderId": "...", ...}]
```

---

## Known bugs to fix before this works end-to-end

### Bug 1 — Event name mismatch (messages never appear in real time)

`message.handler.ts` emits using the Redis channel name as the event:

```ts
io.to(channelId).emit(channel, msg); // channel = "/api/messages/create"
```

But the frontend (`use-direct-messages.ts`, `use-channel-messages.ts`) listens for:

```ts
socket.on("message:new", ...)
```

These don't match → messages are broadcast by the server but the client never catches them.

**Fix:** change the emit in `message.handler.ts`:

```ts
io.to(channelId).emit("message:new", msg);
```

---

### Bug 2 — `join_room` / `leave_room` not handled server-side

The frontend sends these events when entering/leaving a DM:

```ts
socket.send("join_room", { room: `dm:${recipientId}` });
socket.send("leave_room", { room: `dm:${recipientId}` });
```

But `server.ts` has no listener for them — rooms are managed only through the Redis `init` event.
The frontend's room name (`dm:<userId>`) also likely differs from the actual room ID stored in `rooms` (the DB channel/DM ID).

---

### Bug 3 — `requestHandler` is a no-op

Friend request real-time delivery is commented out in `request.handler.ts`. Pending requests won't appear live.

---

## Checking websocket logs during a DM test

```bash
docker logs -f websocket
```

When **Window A** connects, you should see:

```
io.use: { id: 'uuid-a', name: 'user_a' }
socket uuid-a joined room <dmChannelId>
```

When a message is sent from the backend, Redis publishes to `/api/messages/create`, and you should see:

```
Got message from channel:  /api/messages/create
[onMessageNew]: { id: '...', content: 'hello', channelId: '...' }
```

If these lines appear but the message doesn't show in **Window B**, it's Bug 1 (event name mismatch).
