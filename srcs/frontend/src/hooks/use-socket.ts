"use client";

import { useEffect, useRef, useState } from "react";
import { type Socket, io } from "socket.io-client";

type EventHandler = (payload: unknown) => void;

export type SocketContext = {
  send: (event: string, payload: unknown) => void;
  on: (event: string, handler: EventHandler) => () => void;
  connected: boolean;
};

export function useSocket(): SocketContext {
  const socketRef = useRef<Socket | null>(null);
  const listenersRef = useRef(new Map<string, Set<EventHandler>>());
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // const socket = io("http://localhost:3001", {
    const socket = io("/", {
      path: "/socket.io/",
      transports: ["websocket"],
      withCredentials: true,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.onAny((event, payload) => {
      const handlers = listenersRef.current.get(event);
      if (!handlers) return;

      handlers.forEach((handler) => {
        handler(payload);
      });
    });

    const listeners = listenersRef.current;

    return () => {
      socket.disconnect();
      socketRef.current = null;
      listeners.clear();
    };
  }, []);

  function send(event: string, payload: unknown) {
    const socket = socketRef.current;
    if (!socket) return;

    socket.emit(event, payload);
  }

  function on(event: string, handler: EventHandler) {
    const listeners = listenersRef.current;

    if (!listeners.has(event)) {
      listeners.set(event, new Set());
    }

    listeners.get(event)!.add(handler);

    return () => {
      const set = listeners.get(event);
      if (!set) return;
      set.delete(handler);
    };
  }

  return {
    send,
    on,
    connected,
  };
}
