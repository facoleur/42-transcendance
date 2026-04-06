"use client";

import { type Socket, io } from "socket.io-client";
import { UserStatus } from "@/types/user";
import { create } from "zustand";

type EventHandler = (payload: unknown) => void;

type SocketStore = {
  socket: Socket | null;
  connected: boolean;
  listeners: Map<string, Set<EventHandler>>;
  presences: Map<string, UserStatus>;
  setPresence: (userId: string, status: UserStatus) => void;
  connect: () => void;
  disconnect: () => void;
  send: (event: string, payload: unknown) => void;
  emit: (event: string, ...args: unknown[]) => void;
  on: (event: string, handler: EventHandler) => () => void;
};

export const useSocketStore = create<SocketStore>((set, get) => ({
  socket: null,
  connected: false,
  listeners: new Map(),
  presences: new Map(),
  setPresence: (userId, status) =>
    set((s) => ({ presences: new Map(s.presences).set(userId, status) })),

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
      if (process.env.NODE_ENV !== "production")
        console.log(`[socket←] ${event}`, payload ?? "");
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
  emit: (event, ...args) => get().socket?.emit(event, ...args),

  on: (event, handler) => {
    const { listeners } = get();
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event)!.add(handler);
    return () => {
      listeners.get(event)?.delete(handler);
    };
  },
}));
