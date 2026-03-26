<!-- AI generated (claude Opus 4.6) -->

## Recommended TanStack Query Structure

### Directory Layout

```
src/
├── services/                    # API layer (raw fetch calls)
│   ├── api-client.ts            # Base fetch wrapper (auth headers, base URL)
│   ├── messages.api.ts          # GET /messages, POST /messages, etc.
│   ├── servers.api.ts           # GET /servers, GET /servers/:id/channels
│   ├── friends.api.ts           # GET /friends, POST /friend-requests
│   ├── dms.api.ts               # GET /dms, GET /dms/:id
│   └── users.api.ts             # GET /users/me, PATCH /users/me
│
├── hooks/
│   ├── queries/                 # TanStack useQuery hooks
│   │   ├── use-messages-query.ts
│   │   ├── use-servers-query.ts
│   │   ├── use-channels-query.ts
│   │   ├── use-friends-query.ts
│   │   ├── use-dms-query.ts
│   │   └── use-user-query.ts
│   │
│   ├── mutations/               # TanStack useMutation hooks
│   │   ├── use-send-message.ts
│   │   ├── use-friend-request.ts
│   │   ├── use-update-user.ts
│   │   └── use-create-server.ts
│   │
│   ├── messages/                # (existing) socket-specific hooks
│   │   ├── use-message-socket.ts
│   │   └── use-direct-messages.ts
│   │
│   └── use-socket.ts            # (existing)
│
├── lib/
│   ├── query-client.ts          # QueryClient config (staleTime, gcTime, etc.)
│   ├── query-keys.ts            # Centralized query key factory
│   └── socket-context.tsx       # (existing)
```

### Key Design Decisions

#### 1. Query Keys Factory — the backbone

Centralize all keys in one place. This is critical for cache invalidation when sockets push updates.

```ts
// lib/query-keys.ts
export const queryKeys = {
  messages: {
    all: (channelId: string) => ["messages", channelId] as const,
    infinite: (channelId: string) =>
      ["messages", channelId, "infinite"] as const,
  },
  servers: {
    all: () => ["servers"] as const,
    detail: (id: string) => ["servers", id] as const,
    channels: (id: string) => ["servers", id, "channels"] as const,
  },
  dms: {
    all: () => ["dms"] as const,
    detail: (id: string) => ["dms", id] as const,
  },
  friends: {
    all: () => ["friends"] as const,
    pending: () => ["friends", "pending"] as const,
  },
  user: {
    me: () => ["user", "me"] as const,
  },
};
```

#### 2. What goes through REST (useQuery) vs Socket

| Data                   | Fetch via              | Real-time via                     | Why                                              |
| ---------------------- | ---------------------- | --------------------------------- | ------------------------------------------------ |
| **Message history**    | `useInfiniteQuery`     | Socket pushes new msgs into cache | Need pagination for scroll-back, socket for live |
| **Servers list**       | `useQuery`             | Socket (server added/removed)     | Rarely changes, REST is fine for initial load    |
| **Channel list**       | `useQuery`             | Socket (channel CRUD)             | Same as above                                    |
| **Friends list**       | `useQuery`             | Socket (friend request events)    | Infrequent updates                               |
| **DM list**            | `useQuery`             | Socket (new DM conversation)      | Need ordering by recent activity                 |
| **User presence**      | **None** — socket only | Socket (presence events)          | Too ephemeral for REST, pure real-time           |
| **Typing indicators**  | **None** — socket only | Socket                            | Ephemeral, no caching needed                     |
| **Voice/WebRTC state** | **None** — socket only | Socket + WebRTC signaling         | Pure real-time                                   |

#### 3. Socket → Query Cache bridge pattern

This is the most important pattern for your app. Sockets don't replace React Query — they **feed into it**:

```ts
// Hook that bridges socket events into the React Query cache
// e.g., in use-message-socket.ts

// On "message:new" socket event:
queryClient.setQueryData(queryKeys.messages.infinite(channelId), (old) =>
  prependMessage(old, newMessage),
);

// On "message:delete" socket event:
queryClient.setQueryData(queryKeys.messages.infinite(channelId), (old) =>
  removeMessage(old, messageId),
);
```

This means: REST loads the initial data, sockets keep it live, and React Query is the **single source of truth** for the UI.

#### 4. Messages — use `useInfiniteQuery`

Messages need cursor-based pagination (you already have this pattern). `useInfiniteQuery` handles this natively:

```
useInfiniteQuery → fetches page 1 (newest messages)
  user scrolls up → fetchNextPage → fetches page 2 (older messages)
  socket event → setQueryData → prepend to page 1
```

This replaces your current `useState` + `fetchMessages()` + `loadMore()` pattern in `use-messages.ts`.

#### 5. QueryClient config tuned for Discord-like app

```ts
// lib/query-client.ts
new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 min — sockets keep data fresh anyway
      gcTime: 1000 * 60 * 30, // 30 min — keep cached channels in memory
      refetchOnWindowFocus: false, // sockets handle freshness
      retry: 2,
    },
  },
});
```

`refetchOnWindowFocus: false` is key — in a socket-driven app, you don't want REST refetches fighting with socket updates.

#### 6. Optimistic mutations

Your current optimistic update pattern in `use-messages.ts` maps directly to `useMutation` with `onMutate`:

```
useMutation(sendMessage)
  → onMutate: optimistically add temp message to cache
  → onSuccess: replace temp with real message
  → onError: rollback (remove temp message)
```

### Data Flow Summary

```
                    ┌─────────────────────┐
                    │    React Query       │
                    │   (Cache = Source    │
                    │    of Truth)         │
                    └──┬──────────┬───────┘
                       │          │
              useQuery/         setQueryData
           useInfinite          (cache writes)
              Query               │
                       │          │
              ┌────────┘    ┌─────┘
              ▼             ▼
        ┌──────────┐  ┌──────────┐
        │  REST    │  │  Socket  │
        │  API     │  │  Events  │
        │ (initial │  │ (live    │
        │  load +  │  │  updates)│
        │  mutate) │  │          │
        └──────────┘  └──────────┘
```

### What stays outside React Query

- **Socket connection state** → keep in `SocketContext` (as-is)
- **Typing indicators** → `useState` in component or socket hook (ephemeral, no caching)
- **Voice/WebRTC state** → dedicated context or Zustand store (complex, stateful, no REST)
- **UI state** (modals, selected channel) → `useState` / URL params (as-is)

---

### Summary

- **`services/`** = raw API calls (pure functions, no React)
- **`hooks/queries/`** = `useQuery` / `useInfiniteQuery` wrappers that call services
- **`hooks/mutations/`** = `useMutation` wrappers with optimistic updates
- **`lib/query-keys.ts`** = single source of truth for cache keys
- **Socket hooks** write directly into the React Query cache via `queryClient.setQueryData`
- Messages use `useInfiniteQuery`, everything else uses `useQuery`
