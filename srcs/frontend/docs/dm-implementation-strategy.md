# DM Implementation Strategy

## Current Architecture (how channels work — the reference)

```
User sends message
  → socket.emit("message:send", { channelId, content })
  → socket server: POST /api/messages { channelId, text }
  → backend persists, publishes redis "message:created"
  → websocket server broadcasts "message:new" to room "channel:{channelId}"
  → useChannelMessages receives event, updates React Query cache
```

DMs must follow the exact same flow. The key insight: **a DM is just a Channel with `type: "dm"` connecting two users**. The `channelId` stays the unified identifier everywhere — no `recipientId` plumbing needed at the message level.

---

## The Problem With the Current DM Approach

`useDirectMessages` currently sends `{ recipientId, content }` and joins room `dm:{recipientId}`. This doesn't match the channel-based architecture and requires special-casing everywhere.

**Fix:** use the DM's real `channelId` just like channels do.

---

## Target Flow

```
1. User opens /channels/me/:dmChannelId
2. useDirectMessages(dmChannelId) — same shape as useChannelMessages(channelId)
3. socket joins room "channel:{dmChannelId}"
4. message:send { channelId: dmChannelId, content }
5. backend creates message, redis publishes message:created
6. websocket broadcasts to room "channel:{dmChannelId}"
7. both participants receive it (they're both in that room)
```

The only DM-specific work is **before** you open the chat: listing DMs and creating/finding the channel between two users.

---

## What Needs to Be Built

### 1. Backend — `GET /api/dms`

Returns the list of DM channels for the current user with recipient info.

```ts
// channel.handler.ts
async listDms(req, reply) {
  const dms = await channelService.getDmChannels(req.user.id);
  reply.send(dms);
}

// channel.service.ts / channel.repo.ts
getDmChannels(userId) {
  return prisma.channel.findMany({
    where: { type: "dm", users: { some: { id: userId } } },
    include: { users: true },
  });
}
```

Route: `GET /api/dms` → protected, returns `DirectMessage[]`.

---

### 2. Backend — `POST /api/dms`

Finds or creates a DM channel between current user and a friend.

```ts
async createDm(req, reply) {
  const { friendId } = req.body;
  const channel = await channelService.findOrCreateDmChannel(req.user.id, friendId);
  reply.send({ channelId: channel.id });
}

// findOrCreateDmChannel: check if a dm channel already exists between the two users
// → if yes, return it; if no, create it (createDmChannel already exists in channel.repo.ts)
```

Route: `POST /api/dms` → returns `{ channelId: string }`.

---

### 3. Frontend — `dmQueries`

```ts
// services/queries/dms.ts
export const dmQueries = {
  list: () => api.get<DirectMessage[]>("/dms"),
  create: (friendId: string) =>
    api.post<{ channelId: string }>("/dms", { friendId }),
};
```

---

### 4. Frontend — `use-create-dm` hook

```ts
// hooks/dms/use-create-dm.ts
export function useCreateDm() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (friendId: string) => dmQueries.create(friendId),
    onSuccess: ({ channelId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dms.all() });
      router.push(`/channels/me/${channelId}`);
    },
  });
}
```

`NewDmDialog` calls this instead of navigating directly to `/channels/me/{friendId}`.

---

### 5. Frontend — Fix `useDirectMessages`

Align it with `useChannelMessages` — accept `dmChannelId`, not `recipientId`:

```ts
// hooks/messages/use-direct-messages.ts
export function useDirectMessages(dmChannelId: string): UseMessagesHookReturn {
  // join room "channel:{dmChannelId}" — same as channel messages
  // send: socket.emit("message:send", { channelId: dmChannelId, content })
  // listen: "message:new" → update queryKeys.dms.detail(dmChannelId) cache
}
```

No changes needed in the socket server or websocket server — they already handle `channelId`.

---

### 6. Frontend — Fix the DM page route

```
app/channels/me/[dmId]/page.tsx
```

`dmId` is now the real `channelId`. Pass it to `useDirectMessages(dmId)` directly.

---

### 7. Frontend — Fix `use-dms` + `dms-list`

```ts
// hooks/dms/use-dms.ts
export default function useDms() {
  return useQuery({
    queryKey: queryKeys.dms.all(),
    queryFn: dmQueries.list,
  });
}
```

`DmsList` already maps over DMs and links to `/channels/me/${dm.id}` — this will work once the backend returns real channel IDs.

---

## Summary of Changes

| Layer    | File                                    | Change                                            |
| -------- | --------------------------------------- | ------------------------------------------------- |
| Backend  | `channel.handler.ts`                    | Add `listDms`, `createDm` handlers                |
| Backend  | `channel.service.ts`                    | Add `getDmChannels`, `findOrCreateDmChannel`      |
| Backend  | `channels.routes.ts`                    | Add `GET /dms`, `POST /dms` routes                |
| Frontend | `services/queries/dms.ts`               | Add `create` query                                |
| Frontend | `hooks/dms/use-create-dm.ts`            | New mutation hook                                 |
| Frontend | `hooks/dms/use-dms.ts`                  | Point to real `/dms` endpoint                     |
| Frontend | `hooks/messages/use-direct-messages.ts` | Use `channelId` instead of `recipientId`          |
| Frontend | `app/channels/me/[dmId]/page.tsx`       | Pass `dmId` as `channelId` to `useDirectMessages` |
| Frontend | `components/new-dm-dialog.tsx`          | Call `useCreateDm` instead of navigating directly |

No changes needed in: socket server, websocket server, message handler, Redis pub/sub. The channel-based message flow already handles DMs once the channel exists.
