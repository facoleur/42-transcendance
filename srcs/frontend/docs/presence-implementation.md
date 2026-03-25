# Presence System — How It Works, Issues & Improvements

Current state analysis as of branch `44-feat-handle-presence-of-users-with-sockets-and-dynamic-updates`.

---

## Architecture Overview

Presence (online/offline status) is tracked in **Redis** on the WebSocket server and propagated to clients via **Socket.IO events**. The frontend stores status inside the **React Query cache** so all components consuming friend/member data automatically re-render.

```
Redis Set "presence:online"
  ↕ (sadd / srem / smismember)
WebSocket Server (server.ts)
  ↕ user:online / user:offline events
Frontend socket (socket-store.ts)
  ↕ setQueryData / setQueriesData
React Query cache
  ↕ re-render
Components (FriendListItem, MemberItem, etc.)
```

---

## Complete Flow

### 1. Connection

```
User opens /channels/*
  → SocketInit component mounts → socket.io connects (withCredentials)
  → WebSocket middleware validates JWT from cookie
  → socket.data.user = { id, ... }
  → User joins room "user:{userId}"
  → redis.sadd("presence:online", userId)
  → Server broadcasts "user:online" { userId } to all shared rooms
    (channel rooms the user is a member of)
  → Server also tells the connecting user which contacts are already online
    (iterates shared rooms, collects unique userIds already connected)
```

### 2. Initial Snapshot (`presence:get`)

When `usePresence` mounts (inside `channels/layout.tsx`):

```
  → Reads friends list from React Query cache
  → If friends are present: emits "presence:get" [friendId, ...]
  → Server replies with Record<userId, "online"|"offline"> via SMISMEMBER
  → updateStatus() is called for each entry → cache patched
```

### 3. Real-Time Updates

```
Friend B connects / disconnects
  → Server emits "user:online" | "user:offline" { userId: B }
  → usePresence listener fires → updateStatus(B, status)
  → setQueryData patches: friends list, DMs list
  → setQueriesData patches: all server member caches
  → Components re-render automatically
```

### 4. Disconnection

```
User closes tab / navigates away
  → Socket disconnects
  → Server checks: are there other sockets for this userId?
  → If none: redis.srem("presence:online", userId)
  → Broadcasts "user:offline" { userId } to all shared rooms
```

---

## Key Files

| File                                              | Role                                                            |
| ------------------------------------------------- | --------------------------------------------------------------- |
| `srcs/websocket/app/src/server.ts`                | Connect/disconnect handlers, Redis presence, `presence:get` RPC |
| `srcs/websocket/app/src/services/user.service.ts` | Room management, broadcast on connect                           |
| `srcs/frontend/src/hooks/use-presence.ts`         | Socket listeners + React Query cache patching                   |
| `srcs/frontend/src/app/channels/layout.tsx`       | Mounts `usePresence()` and `useFriendsRealtime()`               |
| `srcs/frontend/src/lib/socket-store.ts`           | Zustand-based socket singleton                                  |
| `srcs/frontend/src/lib/socket-init.tsx`           | Connects socket on mount, disconnects on unmount                |

---

## Known Issues

### 1. Page Reload → Stale / All-Offline Status

**This is the main bug.**

`usePresence` calls `presence:get` only once, at mount time, using whatever is in the React Query cache at that moment:

```ts
// use-presence.ts line 72-83
const friends = queryClient.getQueryData<Friend[]>(queryKeys.friends.all());
if (friends?.length) {
  socket.emit("presence:get", friendIds, callback);
}
```

On a hard reload:

1. The layout mounts → `usePresence` effect runs immediately
2. The friends query (`/api/users/me/friends`) hasn't resolved yet
3. `queryClient.getQueryData(...)` returns `undefined`
4. `presence:get` is never emitted
5. All friends show as offline until a friend connects/disconnects (which triggers a live event)

**There is no retry or re-fetch of the presence snapshot.**

---

### 2. `presence:get` Is Never Re-Emitted After Socket Reconnect

If the socket drops and reconnects (network blip, server restart), the `usePresence` effect does **not** re-run because `socket` (from `useSocketStore.getState()`) is a stable reference — the Zustand store doesn't change. The snapshot is lost.

---

### 3. `presenceCache` Is Never Cleared on Logout

`presenceCache` is a **module-level `Map`** — it persists across route navigation and even across user sessions within the same browser tab. If user A logs out and user B logs in, user B inherits user A's stale presence cache.

```ts
// use-presence.ts line 14
const presenceCache = new Map<string, UserStatus>();
```

The exported `getPresenceStatus()` utility reads from this map, so it could return wrong data post-logout.

---

### 4. Server Members Get No Initial Snapshot

`presence:get` only queries friend IDs. Server member presence is only populated when a member connects/disconnects after the page loads. On reload, all server members appear offline until the next event.

---

### 5. `useSocketStore.getState()` Is Not Reactive

```ts
// use-presence.ts line 21
const socket = useSocketStore.getState();
```

Using `getState()` instead of the Zustand `useSocketStore()` hook means React doesn't re-render `usePresence` if the socket state changes. For now this is safe because the socket object itself is stable, but it's a fragile pattern.

---

## Suggested Improvements

### Fix 1 — Re-fetch Presence Snapshot After Friends Load

Replace the one-shot snapshot with a query that reacts to friends being loaded:

```ts
// Option A: watch for friends query to resolve, then emit presence:get
const friends = queryClient.getQueryData<Friend[]>(queryKeys.friends.all());
useEffect(() => {
  if (!friends?.length) return;
  const friendIds = friends.map((f) => f.id);
  socket.emit("presence:get", friendIds, (statuses) => {
    Object.entries(statuses).forEach(([id, status]) =>
      updateStatus(id, status),
    );
  });
}, [friends]); // re-runs when friends data arrives
```

Or more robustly, listen to cache changes via a query observer so this fires even if `friends` is loaded after the hook mounts.

---

### Fix 2 — Re-request Snapshot on Socket Reconnect

```ts
// In the socket-store or use-presence, listen to the "connect" event
socket.on("connect", () => {
  const friends = queryClient.getQueryData<Friend[]>(queryKeys.friends.all());
  if (friends?.length) {
    socket.emit(
      "presence:get",
      friends.map((f) => f.id),
      (statuses) => {
        Object.entries(statuses).forEach(([id, status]) =>
          updateStatus(id, status),
        );
      },
    );
  }
});
```

This ensures status is refreshed every time the socket (re)connects — covering both initial load and reconnects.

---

### Fix 3 — Clear `presenceCache` on Logout

Either expose a `clearPresenceCache()` from `use-presence.ts` and call it in the logout handler, or move the map inside the Zustand socket store so it's destroyed with the session.

---

### Fix 4 — Include Server Member IDs in `presence:get`

When viewing a server, also query the presence of the server's members, not just friends. Since member lists are already in cache, collect their IDs and batch them into the same `presence:get` call.

---

### Fix 5 — Backend: Return Presence in REST Response (Alternative Approach)

A simpler alternative to the snapshot RPC is having the REST endpoints (`GET /api/users/me/friends`, `GET /api/servers/:id/members`) query Redis and include `status` in the response. This eliminates the frontend snapshot problem entirely — the initial data is always fresh from the first HTTP fetch.

The cost is a Redis round-trip on every REST request. For small friend/member counts this is negligible.

---

### Simplification — Remove `presenceCache` Module-Level Map

Currently `presenceCache` exists to prevent React Query timing races. With proper query invalidation and the reconnect fix in place, this map is redundant overhead. The React Query cache is the single source of truth and should not be shadowed by a separate in-memory map.

If `getPresenceStatus(userId)` is needed outside of React context, read from the query client directly:

```ts
export function getPresenceStatus(
  userId: string,
  queryClient: QueryClient,
): UserStatus {
  const friends = queryClient.getQueryData<Friend[]>(queryKeys.friends.all());
  return friends?.find((f) => f.id === userId)?.status ?? "offline";
}
```

---

## Sequence Diagram — Reload Bug

```
Page reload
  ↓
socket connects → server emits "user:online" for self
usePresence mounts
  → friends cache: EMPTY (query in-flight)
  → presence:get NOT emitted
friends query resolves → cache filled with status="offline" (REST doesn't hit Redis)
  → all friends show offline ❌

Meanwhile:
  friends B, C, D are online but no event comes until they change state
```

## Sequence Diagram — With Fix 2 (Reconnect Snapshot)

```
Page reload
  ↓
socket connects → "connect" event fires in usePresence
  → friends cache may be empty → skip (or wait)
friends query resolves
  → Fix 1: presence:get emitted for all friends
  → Server replies with current Redis state
  → Cache patched: B="online", C="online", D="offline"
  → All dots correct immediately ✓
```

---

## Events Reference

| Event          | Direction             | Payload              | When                                  |
| -------------- | --------------------- | -------------------- | ------------------------------------- |
| `user:online`  | server → client       | `{ userId: string }` | A user connects                       |
| `user:offline` | server → client       | `{ userId: string }` | A user disconnects (last socket)      |
| `presence:get` | client → server (RPC) | `string[]` (userIds) | Client requests batch status snapshot |
