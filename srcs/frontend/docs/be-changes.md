# Backend Changes — Implementation Plan

This document covers all required backend fixes and additions derived from the feedback review. Changes are grouped by priority (bugs first, enhancements, new endpoints). The goal is **zero breaking changes** on existing response shapes — only additions.

---

## 1. Bug Fixes

### 1.1 `POST /api/servers/:serverId/channels` — 500 on duplicate name → should be 409

**Root cause:** `serverHandler.createServerChannel` calls `channelService.createChannel` without wrapping it in a try/catch for Prisma unique-constraint violations (`P2002`). The 409 guard exists in `channelHandler.createChannel` (the standalone channel route) but was never added to the server-scoped handler.

**Fix — `server.handler.ts` (`createServerChannel`)**

```ts
async createServerChannel(req) {
    if (!req.serverRole || req.serverRole.role !== 'admin')
        throw new HttpError(403, "Forbidden");
    try {
        return await channelService.createChannel({
            userId: req.user!.id,
            serverId: req.params.serverId,
            name: req.body.name,
            type: req.body.type
        });
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
            throw new HttpError(409, "Channel name already exists");
        throw err;
    }
}
```

---

### 1.2 `DELETE /api/servers/:serverId/bans/:targetUserId` — 200 but does nothing

**Root cause:** `serverHandler.unbanServer` is fully commented out. It also reads from `req.body.targetUserId` (wrong — it's a URL param). Returns `undefined` → Fastify responds 200.

**Fix — three layers:**

**`serverBan.repo.ts`** — add `deleteServerBan`:

```ts
async deleteServerBan(data: { userId: string; serverId: string }) {
    return prisma.serverBan.delete({
        where: {
            userId_serverId: {
                userId: data.userId,
                serverId: data.serverId
            }
        }
    });
}
```

**`server.service.ts`** — add `unbanServer`:

```ts
async unbanServer(data: { userId: string; serverId: string }) {
    return serverBanRepo.deleteServerBan(data);
}
```

**`server.handler.ts`** — implement `unbanServer`:

```ts
async unbanServer(req: FastifyRequest<{
    Params: { serverId: string; targetUserId: string }
}>) {
    const { targetUserId } = req.params;
    const target = await userService.getUser({ userId: targetUserId });
    if (!target)
        throw new HttpError(404, "Not found");
    if (!req.serverRole || req.serverRole.role !== 'admin')
        throw new HttpError(403, "Forbidden");
    const ban = await serverBanRepo.getServerBan({ userId: targetUserId, serverId: req.params.serverId });
    if (!ban)
        throw new HttpError(404, "Not found");
    return serverService.unbanServer({ userId: targetUserId, serverId: req.params.serverId });
}
```

---

### 1.3 `GET /api/users/me/blocks` — 500 internal error

**Root cause:** `userBlockRepo.getUserBlocks` returns raw `UserBlock` records (`{ id, userId, blockedUserId, createdAt }`) with no include. The response serializer or consumer fails because `blockedUser` is not populated.

**Fix — `userBlock.repo.ts`** — include `blockedUser`, map to user objects:

```ts
async getUserBlocks(data: { userId: string }) {
    const blocks = await prisma.userBlock.findMany({
        where: { userId: data.userId },
        include: {
            blockedUser: {
                select: { id: true, username: true, avatar: true, bio: true }
            }
        }
    });
    return blocks.map(b => b.blockedUser);
}
```

---

## 2. Response Enhancements (non-breaking additions)

### 2.1 `GET /api/servers/:serverId/users` — include `role` per user

**Root cause:** `serverRepo.getServerUsers` queries `serverRole` with `select: { user: true }` and maps to bare user objects, discarding the role.

**Fix — `server.repo.ts`** (`getServerUsers`):

```ts
async getServerUsers(data: { serverId: string }) {
    const roles = await prisma.serverRole.findMany({
        where: { serverId: data.serverId },
        select: {
            role: true,
            user: true
        }
    });
    return roles.map(r => ({ ...r.user, role: r.role }));
}
```

New response shape per item:

```json
{ "id": "...", "username": "...", "avatar": null, "bio": null, "role": "admin" }
```

---

### 2.2 `GET /api/users/me/requestsSent` and `requestsReceived` — include user objects

**Root cause:** `requestRepo.getUserRequestsSent/Received` use bare `findMany` without including the related user.

**Fix — `request.repo.ts`**:

```ts
async getUserRequestsSent(data: { userId: string }) {
    return prisma.request.findMany({
        where: { senderId: data.userId },
        include: {
            receiver: { select: { id: true, username: true, avatar: true } }
        }
    });
}

async getUserRequestsReceived(data: { userId: string }) {
    return prisma.request.findMany({
        where: { receiverId: data.userId },
        include: {
            sender: { select: { id: true, username: true, avatar: true } }
        }
    });
}
```

New response shape per item:

```json
{
  "id": "...",
  "senderId": "...",
  "receiverId": "...",
  "status": "pending",
  "createdAt": "...",
  "sender": { "id": "...", "username": "...", "avatar": null }
}
```

---

### 2.3 `GET /api/channels/:channelId/messages` — include `user` per message

**Root cause:** `messageRepo.getMessages` uses bare `findMany` without including the author.

**Fix — `message.repo.ts`** (`getMessages`):

```ts
async getMessages(data: { userId: string; channelId: string }) {
    return prisma.message.findMany({
        where: { channelId: data.channelId },
        include: {
            user: { select: { id: true, username: true, avatar: true } }
        },
        orderBy: { createdAt: 'asc' }
    });
}
```

New response shape per item:

```json
{
  "id": "...",
  "text": "Hello",
  "userId": "...",
  "channelId": "...",
  "createdAt": "...",
  "user": { "id": "...", "username": "alice", "avatar": null }
}
```

---

## 3. New Endpoints

### 3.1 `GET /api/servers/:serverId/me` — get current user's role in a server

Returns the calling user's role in the given server (useful to determine UI permissions without fetching all users).

**`server.handler.ts`** — add `getServerMe`:

```ts
async getServerMe(req: FastifyRequest<{ Params: { serverId: string } }>) {
    if (!req.serverRole)
        throw new HttpError(403, "Forbidden");
    return { role: req.serverRole.role };
}
```

**`servers.routes.ts`** — register before `/:serverId`:

```ts
app.get("/api/servers/:serverId/me", {
  preHandler: [app.requireAuth, serverHandler.validate],
  handler: serverHandler.getServerMe,
});
```

Response:

```json
{ "role": "admin" }
```

or 403 if not a member.

---

### 3.2 `PATCH /api/servers/:serverId/users/:targetUserId` — promote user to admin

Admin-only. Promotes a server member to `admin`.

**`serverRole.repo.ts`** — add `updateServerRole`:

```ts
async updateServerRole(data: { userId: string; serverId: string; role: 'admin' | 'user' }) {
    return prisma.serverRole.update({
        where: {
            userId_serverId: { userId: data.userId, serverId: data.serverId }
        },
        data: { role: data.role }
    });
}
```

**`server.service.ts`** — add `promoteUser`:

```ts
async promoteUser(data: { serverId: string; targetUserId: string; role: 'admin' | 'user' }) {
    return serverRoleRepo.updateServerRole({
        userId: data.targetUserId,
        serverId: data.serverId,
        role: data.role
    });
}
```

**`server.handler.ts`** — add `updateServerUser`:

```ts
async updateServerUser(req: FastifyRequest<{
    Params: { serverId: string; targetUserId: string };
    Body: { role: 'admin' | 'user' }
}>) {
    if (!req.serverRole || req.serverRole.role !== 'admin')
        throw new HttpError(403, "Forbidden");
    if (req.user!.id === req.params.targetUserId)
        throw new HttpError(400, "Bad request");
    const targetRole = await serverRoleRepo.getServerRole({
        userId: req.params.targetUserId,
        serverId: req.params.serverId
    });
    if (!targetRole)
        throw new HttpError(404, "Not found");
    return serverService.promoteUser({
        serverId: req.params.serverId,
        targetUserId: req.params.targetUserId,
        role: req.body.role
    });
}
```

**`servers.routes.ts`** — register (must come before `DELETE /users/:targetUserId`):

```ts
app.patch("/api/servers/:serverId/users/:targetUserId", {
  preHandler: [app.requireAuth, serverHandler.validate],
  handler: serverHandler.updateServerUser,
});
```

Request body:

```json
{ "role": "admin" }
```

---

### 3.3 `GET /api/users/me/friends/:friendId` — get a specific friend by ID

**`user.repo.ts`** — `getUserFriend` already exists, just expose it:

```ts
// Already in user.repo.ts:
async getUserFriend(data: { userId: string; targetUserId: string }) { ... }
```

**`user.service.ts`** — add `getUserFriend`:

```ts
async getUserFriend(data: { userId: string; targetUserId: string }) {
    return userRepo.getUserFriend(data);
}
```

**`user.handler.ts`** — add `getUserFriendById`:

```ts
async getUserFriendById(req: FastifyRequest<{ Params: { friendId: string } }>) {
    const friend = await userService.getUserFriend({
        userId: req.user!.id,
        targetUserId: req.params.friendId
    });
    if (!friend)
        throw new HttpError(404, "Not found");
    return friend;
}
```

**`users.routes.ts`** — register:

```ts
app.get("/api/users/me/friends/:friendId", {
  preHandler: app.requireAuth,
  handler: userHandler.getUserFriendById,
});
```

---

## 4. Logic Fixes

### 4.1 Last admin cannot leave server — must promote another user first

**Root cause:** `serverHandler.leaveServer` has no guard preventing the last admin from leaving.

**Fix — `server.handler.ts`** (`leaveServer`):

```ts
async leaveServer(req) {
    const role = req.serverRole;
    if (!role)
        throw new HttpError(403, "Forbidden");

    if (role.role === 'admin') {
        // Count remaining admins
        const adminCount = await prisma.serverRole.count({
            where: { serverId: req.params.serverId, role: 'admin' }
        });
        if (adminCount <= 1)
            throw new HttpError(403, "You must promote another member to admin before leaving");
    }

    return serverService.leaveServer({
        userId: req.user!.id,
        serverId: req.params.serverId
    });
}
```

To avoid importing Prisma directly in the handler, expose a helper in `serverRoleRepo`:

```ts
// serverRole.repo.ts
async countAdmins(data: { serverId: string }) {
    return prisma.serverRole.count({
        where: { serverId: data.serverId, role: 'admin' }
    });
}
```

Then call `serverRoleRepo.countAdmins(...)` in the handler.

---

## 5. Documentation

### 5.1 `GET /api/users/me/friends` — available `status` values for PATCH

The `PATCH /api/users/me/friends` endpoint accepts a `status` field in the body. Available values:

| Value      | Who can use it              | Effect                                                       |
| ---------- | --------------------------- | ------------------------------------------------------------ |
| `"accept"` | The receiver of the request | Accepts the pending request, creates friendship + DM channel |
| `"reject"` | The receiver of the request | Rejects the pending request, deletes it                      |
| `"cancel"` | The sender of the request   | Cancels the outgoing pending request, deletes it             |

The `GET /api/users/me/friends` endpoint returns confirmed friends (no `status` field — these are accepted relationships).

The `GET /api/users/me/requestsSent` and `requestsReceived` endpoints return pending requests with `status: "pending"` (from the `Request` model).

---

## 6. Change Summary Table

| #   | Endpoint                                    | Type                            | Layer(s) touched                                              |
| --- | ------------------------------------------- | ------------------------------- | ------------------------------------------------------------- |
| 1.1 | `POST /api/servers/:id/channels`            | Bug fix (500 → 409)             | `server.handler.ts`                                           |
| 1.2 | `DELETE /api/servers/:id/bans/:uid`         | Bug fix (noop → implemented)    | `serverBan.repo.ts`, `server.service.ts`, `server.handler.ts` |
| 1.3 | `GET /api/users/me/blocks`                  | Bug fix (500 → 200)             | `userBlock.repo.ts`                                           |
| 2.1 | `GET /api/servers/:id/users`                | Enhancement (add `role` field)  | `server.repo.ts`                                              |
| 2.2 | `GET /api/users/me/requests*`               | Enhancement (add user object)   | `request.repo.ts`                                             |
| 2.3 | `GET /api/channels/:id/messages`            | Enhancement (add `user` object) | `message.repo.ts`                                             |
| 3.1 | `GET /api/servers/:id/me` _(new)_           | New endpoint                    | route + `server.handler.ts`                                   |
| 3.2 | `PATCH /api/servers/:id/users/:uid` _(new)_ | New endpoint                    | route + handler + service + `serverRole.repo.ts`              |
| 3.3 | `GET /api/users/me/friends/:id` _(new)_     | New endpoint                    | route + `user.handler.ts` + `user.service.ts`                 |
| 4.1 | `DELETE /api/servers/:id/users/me`          | Logic fix (last admin guard)    | `server.handler.ts`, `serverRole.repo.ts`                     |
| 5.1 | `PATCH /api/users/me/friends`               | Docs only                       | —                                                             |
