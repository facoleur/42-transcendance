import { beforeEach, describe, expect, it, vi } from "vitest";
import { io } from "socket.io-client";
import type { UserStatus } from "@/types/user";

const mockedIo = vi.mocked(io);

// Capture socket event handlers registered by the store so we can trigger them
const socketEventHandlers: Record<string, (...args: unknown[]) => void> = {};
let onAnyHandler: ((event: string, payload: unknown) => void) | null = null;

const mockSocket = {
  on: vi.fn((event: string, handler: () => void) => {
    socketEventHandlers[event] = handler;
  }),
  onAny: vi.fn((handler: (event: string, payload: unknown) => void) => {
    onAnyHandler = handler;
  }),
  disconnect: vi.fn(),
  emit: vi.fn(),
};

vi.mock("socket.io-client", () => ({
  io: vi.fn(() => mockSocket),
}));

// Import AFTER mocking to ensure the mock is in place
import { useSocketStore } from "@/stores/socket-store";

function resetStore() {
  // Disconnect any existing socket and reset to initial state
  useSocketStore.setState({
    socket: null,
    connected: false,
    listeners: new Map(),
    presences: new Map(),
  });
  // Clear captured handlers between tests
  Object.keys(socketEventHandlers).forEach((k) => delete socketEventHandlers[k]);
  onAnyHandler = null;
  vi.clearAllMocks();
  // Re-bind the mock implementations after clearAllMocks
  mockSocket.on.mockImplementation((event: string, handler: () => void) => {
    socketEventHandlers[event] = handler;
  });
  mockSocket.onAny.mockImplementation(
    (handler: (event: string, payload: unknown) => void) => {
      onAnyHandler = handler;
    },
  );
}

describe("useSocketStore", () => {
  beforeEach(resetStore);

  describe("initial state", () => {
    it("starts with no socket", () => {
      expect(useSocketStore.getState().socket).toBeNull();
    });

    it("starts as disconnected", () => {
      expect(useSocketStore.getState().connected).toBe(false);
    });

    it("starts with no listeners", () => {
      expect(useSocketStore.getState().listeners.size).toBe(0);
    });

    it("starts with no presences", () => {
      expect(useSocketStore.getState().presences.size).toBe(0);
    });
  });

  describe("connect()", () => {
    it("creates a socket instance", () => {
      useSocketStore.getState().connect();
      expect(mockedIo).toHaveBeenCalledOnce();
      expect(useSocketStore.getState().socket).not.toBeNull();
    });

    it("sets connected to true when the socket emits 'connect'", () => {
      useSocketStore.getState().connect();
      socketEventHandlers["connect"]?.();
      expect(useSocketStore.getState().connected).toBe(true);
    });

    it("sets connected to false when the socket emits 'disconnect'", () => {
      useSocketStore.getState().connect();
      socketEventHandlers["connect"]?.();
      socketEventHandlers["disconnect"]?.();
      expect(useSocketStore.getState().connected).toBe(false);
    });

    it("does not create a second socket if already connected", () => {
      useSocketStore.getState().connect();
      useSocketStore.getState().connect();
      expect(mockedIo).toHaveBeenCalledOnce();
    });
  });

  describe("disconnect()", () => {
    it("calls socket.disconnect()", () => {
      useSocketStore.getState().connect();
      useSocketStore.getState().disconnect();
      expect(mockSocket.disconnect).toHaveBeenCalledOnce();
    });

    it("sets socket to null", () => {
      useSocketStore.getState().connect();
      useSocketStore.getState().disconnect();
      expect(useSocketStore.getState().socket).toBeNull();
    });

    it("sets connected to false", () => {
      useSocketStore.getState().connect();
      socketEventHandlers["connect"]?.();
      useSocketStore.getState().disconnect();
      expect(useSocketStore.getState().connected).toBe(false);
    });

    it("clears all registered listeners", () => {
      useSocketStore.getState().connect();
      useSocketStore.getState().on("message:created", vi.fn());
      useSocketStore.getState().disconnect();
      expect(useSocketStore.getState().listeners.size).toBe(0);
    });
  });

  describe("on()", () => {
    it("registers a handler for the given event", () => {
      const handler = vi.fn();
      useSocketStore.getState().on("message:created", handler);
      expect(useSocketStore.getState().listeners.get("message:created")).toContain(handler);
    });

    it("supports multiple handlers for the same event", () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      useSocketStore.getState().on("message:created", handler1);
      useSocketStore.getState().on("message:created", handler2);
      const set = useSocketStore.getState().listeners.get("message:created");
      expect(set?.size).toBe(2);
    });

    it("returns a cleanup function that removes the handler", () => {
      const handler = vi.fn();
      const cleanup = useSocketStore.getState().on("message:created", handler);
      cleanup();
      expect(useSocketStore.getState().listeners.get("message:created")).not.toContain(handler);
    });

    it("calls the handler when the matching socket event arrives via onAny", () => {
      const handler = vi.fn();
      useSocketStore.getState().connect();
      useSocketStore.getState().on("message:created", handler);

      // Simulate the socket emitting the event through onAny
      onAnyHandler?.("message:created", { text: "hello" });

      expect(handler).toHaveBeenCalledWith({ text: "hello" });
    });

    it("does not call a handler after its cleanup function is invoked", () => {
      const handler = vi.fn();
      useSocketStore.getState().connect();
      const cleanup = useSocketStore.getState().on("message:created", handler);
      cleanup();

      onAnyHandler?.("message:created", { text: "hello" });

      expect(handler).not.toHaveBeenCalled();
    });

    it("only calls the handler for its registered event", () => {
      const handler = vi.fn();
      useSocketStore.getState().connect();
      useSocketStore.getState().on("message:created", handler);

      onAnyHandler?.("friend:online", { userId: "123" });

      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe("setPresence()", () => {
    it("adds a new presence entry", () => {
      useSocketStore.getState().setPresence("user-1", "online" as UserStatus);
      expect(useSocketStore.getState().presences.get("user-1")).toBe("online");
    });

    it("updates an existing presence entry", () => {
      useSocketStore.getState().setPresence("user-1", "online" as UserStatus);
      useSocketStore.getState().setPresence("user-1", "offline" as UserStatus);
      expect(useSocketStore.getState().presences.get("user-1")).toBe("offline");
    });

    it("keeps other entries intact when updating one", () => {
      useSocketStore.getState().setPresence("user-1", "online" as UserStatus);
      useSocketStore.getState().setPresence("user-2", "offline" as UserStatus);
      expect(useSocketStore.getState().presences.get("user-1")).toBe("online");
      expect(useSocketStore.getState().presences.get("user-2")).toBe("offline");
    });

    it("creates a new Map reference (does not mutate in place)", () => {
      const before = useSocketStore.getState().presences;
      useSocketStore.getState().setPresence("user-1", "online" as UserStatus);
      const after = useSocketStore.getState().presences;
      expect(after).not.toBe(before);
    });
  });

  describe("send() and emit()", () => {
    it("send() calls socket.emit with the event and payload", () => {
      useSocketStore.getState().connect();
      useSocketStore.getState().send("message:send", { text: "hi" });
      expect(mockSocket.emit).toHaveBeenCalledWith("message:send", { text: "hi" });
    });

    it("emit() calls socket.emit with arbitrary args", () => {
      useSocketStore.getState().connect();
      useSocketStore.getState().emit("join:channel", "channel-id", { extra: true });
      expect(mockSocket.emit).toHaveBeenCalledWith("join:channel", "channel-id", { extra: true });
    });

    it("send() does nothing when socket is null", () => {
      useSocketStore.getState().send("event", {});
      expect(mockSocket.emit).not.toHaveBeenCalled();
    });
  });
});
