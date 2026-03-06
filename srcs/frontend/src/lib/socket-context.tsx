"use client";

import { type SocketContext, useSocket } from "@/hooks/use-socket";
import { createContext, useContext } from "react";

const SocketContext = createContext<SocketContext | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const socket = useSocket();

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}

export function useSocketContext() {
  const socket = useContext(SocketContext);
  if (!socket) {
    throw new Error("useSocketContext must be used inside SocketProvider");
  }
  return socket;
}
