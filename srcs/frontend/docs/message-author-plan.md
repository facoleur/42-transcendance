# Message Author (username + avatar) — Implementation Plan

## The problem

There are two code paths that deliver messages to the frontend:

### Path A — Initial load (works correctly)

```
GET /api/channels/:channelId/messages
  → messageRepo.getMessages  (findMany WITH include user)
  → returns [{ id, text, userId, channelId, createdAt, user: { id, username, avatar } }]
  → React Query cache populated — groupMessages() works fine
```

### Path B — Real-time (broken)

```
POST /api/messages
  → messageRepo.createMessage  (create WITHOUT include user)
  → returns { id, text, userId, channelId, createdAt }   ← no user field
  → pub.publish("message:created", JSON.stringify(msg))
  → websocket: io.to(channelId).emit("message:created", msg)
  → frontend receives msg.user === undefined
  → groupMessages() → msg.user.username → TypeError
```

The two paths are **inconsistent** at the repository layer.

---

## Root cause

`messageRepo.createMessage` is the only repo method missing `include: { user: ... }`.
`getMessages` and `getMessage` both already have it.

---

## The fix — 4 files, done in order

### 1. `backend/app/src/repositories/message.repo.ts`

Add `include` to `createMessage` so the published message is complete:

```ts
async createMessage(data: { userId: string; channelId: string; text: string }) {
    return prisma.message.create({
        data: {
            text: data.text,
            channel: { connect: { id: data.channelId } },
            user:    { connect: { id: data.userId } }
        },
        include: {
            user: { select: { id: true, username: true, avatar: true } }
        }
    });
}
```

This is **not a schema change** — Prisma schema is untouched. It is a single extra JOIN
on the write query, returning data that is already there. The Redis-published payload
then carries `user` automatically, so the websocket server needs zero changes.

---

### 2. `frontend/src/types/user.ts`

`avatar` is returned by the backend but missing from the `User` type:

```ts
// before
type User = { id: string; username: string; email: string };

// after
type User = {
  id: string;
  username: string;
  email: string;
  avatar: string | null;
};
```

---

### 3. `frontend/src/types/chat.ts`

Uncomment `authorAvatar` so it can be passed through the group:

```ts
export type MessageGroup = {
  id: string;
  authorId: string;
  authorAvatar?: string | null; // was commented out
  author: string;
  messages: Message[];
};
```

---

### 4. `frontend/src/lib/group-messages.ts`

Populate `authorAvatar` from `msg.user.avatar`:

```ts
groups.push({
  id: msg.id,
  authorId: msg.userId,
  authorAvatar: msg.user?.avatar, // add this
  author: msg.user?.username ?? msg.userId,
  messages: [msg],
});
```

---

### 5. `frontend/src/components/chat/message-group.tsx`

Fix the avatar fallback — currently `getInitials(group.authorId)` passes a UUID
into `getInitials`, which produces garbage. Use `author` (the username) instead:

```ts
<AvatarFallback>{getInitials(group.author)}</AvatarFallback>
```

---

### 6. `frontend/src/hooks/messages/use-messages.ts`

Remove the cache-lookup workaround added earlier — it is no longer needed once the
backend fix is in place:

```ts
// remove the block:
if (!message.user) {
  const known = old.find((m) => m.userId === message.userId);
  if (known?.user) return [...old, { ...message, user: known.user }];
}
```

The final `setQueryData` callback becomes the original 3 lines again.

---

## Why this is the best approach

| Concern              | This approach                                                           |
| -------------------- | ----------------------------------------------------------------------- |
| **Correctness**      | Both load and real-time paths return identical message shapes           |
| **Performance**      | One extra JOIN on write — negligible; avoids any extra HTTP round-trips |
| **Simplicity**       | Single source of truth: the repo layer, same as `getMessages`           |
| **No duplication**   | Frontend does not need to re-fetch, enrich, or patch messages           |
| **No schema change** | `prisma/schema.prisma` is untouched                                     |

The alternative (enriching in the frontend from cache) breaks on empty channels and
requires keeping workaround logic in sync with the data shape indefinitely.
