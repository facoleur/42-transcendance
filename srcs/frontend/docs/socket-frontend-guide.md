# How the Frontend Talks to Sockets

## Architecture

```
Browser (React)
  ↕  socket.io-client (via nginx /socket.io/)
Websocket container (srcs/websocket/, port 3001)
  ↕  validates JWT, manages rooms
  ↕  Redis pub/sub (for multi-instance broadcasting)
```

There is **one socket server**: the `websocket` Docker container on port 3001.
The browser connects to it via nginx at `/socket.io/`.

The socket connection is **authenticated** — the server reads the `access_token` cookie and verifies the JWT against Keycloak on every connection. Unauthenticated connections are rejected.

---

## The Socket API You Have

`useSocketContext()` gives you three things:

```ts
const socket = useSocketContext();

socket.send(event, payload); // emit an event to the socket server
socket.on(event, handler); // listen for an event, returns an unsubscribe fn
socket.connected; // boolean
```

The connection is created once in `SocketProvider` and shared globally. You're not creating a new connection per hook.

---

## Pattern 1 — Joining a Room and Listening

When a component mounts, join a room. When it unmounts, leave it and clean up.

```ts
useEffect(() => {
  socket.send("join_room", { room: "channel:abc123" });

  const unsub = socket.on("message:new", (payload) => {
    console.log("new message!", payload);
  });

  return () => {
    socket.send("leave_room", { room: "channel:abc123" });
    unsub(); // stop listening
  };
}, []);
```

The `return` in `useEffect` is the cleanup — it runs when the component unmounts or dependencies change. Always clean up both the room and the listener.

---

## Pattern 2 — Updating React Query Cache on Socket Event

The typical pattern: REST fetches the initial data, the socket keeps it live.

```ts
const queryClient = useQueryClient();
const queryKey = ["messages", channelId];

// 1. REST: fetch initial messages
const { data } = useQuery({
  queryKey,
  queryFn: () => messageQueries.byChannel(channelId),
});

// 2. Socket: append new messages as they arrive
useEffect(() => {
  socket.send("join_room", { room: `channel:${channelId}` });

  const unsub = socket.on("message:new", (payload) => {
    const message = payload as Message;

    queryClient.setQueryData<Message[]>(queryKey, (old) => {
      if (!old) return [message];
      if (old.some((m) => m.id === message.id)) return old; // dedup
      return [...old, message];
    });
  });

  return () => {
    socket.send("leave_room", { room: `channel:${channelId}` });
    unsub();
  };
}, [channelId]);
```

The cache is the single source of truth — the socket just updates it.

---

## Pattern 3 — Sending an Action

Sending a message: just `socket.send`. The server handles persistence and broadcast.

```ts
const sendMessage = (content: string) => {
  socket.send("message:send", { channelId, content });
};
```

```
browser → socket.send("message:send", { channelId, content })
  → websocket container → POST /api/messages (backend)
  → websocket container → io.to("channel:abc123").emit("message:new", saved)
  → browser receives "message:new"
  → setQueryData updates the cache
  → React re-renders
```

---

## Real Example — useChannelMessages

```ts
export function useChannelMessages(channelId: string) {
  const queryClient = useQueryClient();
  const socket = useSocketContext();
  const queryKey = queryKeys.messages.all(channelId);

  // REST: initial load
  const query = useQuery({
    queryKey,
    queryFn: () => messageQueries.byChannel(channelId),
  });

  // Socket: live updates
  useEffect(() => {
    const room = `channel:${channelId}`;
    socket.send("join_room", { room });

    const unsub = socket.on("message:new", (payload) => {
      const message = payload as Message;
      if (message.channelId !== channelId) return; // guard: only our channel

      queryClient.setQueryData<Message[]>(queryKey, (old) => {
        if (!old) return [message];
        if (old.some((m) => m.id === message.id)) return old;
        return [...old, message];
      });
    });

    return () => {
      socket.send("leave_room", { room });
      unsub();
    };
  }, [socket, channelId]);

  return {
    messages: query.data ?? [],
    isLoading: query.isLoading,
    sendMessage: (content: string) =>
      socket.send("message:send", { channelId, content }),
    isConnected: socket.connected,
  };
}
```

---

## Rules to Remember

**1. Always clean up.**
Every `socket.on(...)` returns an unsubscribe. Call it in the `useEffect` return. Always leave the room too.

**2. Always guard incoming events.**
The `message:new` event fires for every room the socket is in. Check `message.channelId === channelId` before updating cache, otherwise all open chat windows update with each other's messages.

**3. `socket.send` is fire-and-forget.**
There's no ack, no return value. If you need confirmation, use REST.

**4. Don't put socket logic in components.**
Keep it in hooks. Components just call `sendMessage(content)` and read `messages`. They don't touch the socket directly.

**5. The socket connection is global.**
`useSocketContext()` returns the single shared socket, created once in `SocketProvider`. You're not creating a new connection per hook — you're registering listeners on the same socket.

---

## Events Glossary

| Event          | Direction        | Payload                  | Description                           |
| -------------- | ---------------- | ------------------------ | ------------------------------------- |
| `join_room`    | browser → server | `{ room: string }`       | Subscribe to a room                   |
| `leave_room`   | browser → server | `{ room: string }`       | Unsubscribe from a room               |
| `message:send` | browser → server | `{ channelId, content }` | Send a message                        |
| `message:new`  | server → browser | `Message`                | A message was persisted and broadcast |
