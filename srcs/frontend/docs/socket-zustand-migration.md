# Socket: Context → Zustand Migration

## Why

- No more `<SocketProvider>` wrapper
- Less boilerplate (no `createContext`, no null-checks)
- Components only re-render when the value they use changes
- Socket is accessible outside React if needed

## What changes

### 1. Create the store

New file: `src/lib/socket-store.ts`

```ts
import { create } from "zustand";
import { type Socket, io } from "socket.io-client";

type EventHandler = (payload: unknown) => void;

type SocketStore = {
  socket: Socket | null;
  connected: boolean;
  listeners: Map<string, Set<EventHandler>>;
  connect: () => void;
  disconnect: () => void;
  send: (event: string, payload: unknown) => void;
  emit: (event: string, ...payload: unknown[]) => void;
  on: (event: string, handler: EventHandler) => () => void;
};

export const useSocketStore = create<SocketStore>((set, get) => ({
  socket: null,
  connected: false,
  listeners: new Map(),

  connect: () => {
    if (get().socket) return;
    const socket = io("/", {
      path: "/socket.io/",
      transports: ["websocket"],
      withCredentials: true,
    });
    socket.on("connect", () => set({ connected: true }));
    socket.on("disconnect", () => set({ connected: false }));
    socket.onAny((event, payload) => {
      get()
        .listeners.get(event)
        ?.forEach((h) => h(payload));
    });
    set({ socket });
  },

  disconnect: () => {
    get().socket?.disconnect();
    set({ socket: null, connected: false });
    get().listeners.clear();
  },

  send: (event, payload) => get().socket?.emit(event, payload),
  emit: (event, ...payload) => get().socket?.emit(event, ...payload),

  on: (event, handler) => {
    const { listeners } = get();
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event)!.add(handler);
    return () => {
      listeners.get(event)?.delete(handler);
    };
  },
}));
```

### 2. Remove the provider from layout

**File:** `src/app/layout.tsx`

Remove the `<SocketProvider>` wrapper. Instead, add a small component that calls `connect()` once:

```tsx
function SocketInit() {
  const connect = useSocketStore((s) => s.connect);
  const disconnect = useSocketStore((s) => s.disconnect);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return null;
}
```

Render `<SocketInit />` inside the layout (no wrapping needed).

### 3. Update consumers (4 files)

Every file that imports `useSocketContext` switches to `useSocketStore`:

| File                             | Before                                    | After                                   |
| -------------------------------- | ----------------------------------------- | --------------------------------------- |
| `hooks/messages/use-messages.ts` | `const socket = useSocketContext()`       | `const { on } = useSocketStore()`       |
| `hooks/voice/index.ts`           | `const { send, on } = useSocketContext()` | `const { send, on } = useSocketStore()` |
| `hooks/use-presence.ts`          | `const socket = useSocketContext()`       | `const { on, emit } = useSocketStore()` |

The API (`send`, `on`, `emit`, `connected`) stays the same — only the import changes.

### 4. Delete old files

- Delete `src/lib/socket-context.tsx`
- Delete `src/hooks/use-socket.ts`

## Order of operations

1. Create `src/lib/socket-store.ts`
2. Update `layout.tsx` (remove provider, add `<SocketInit />`)
3. Update the 3 consumer hooks (swap import)
4. Delete old files
5. Test: sockets still connect, messages arrive, presence works, voice joins/leaves work
