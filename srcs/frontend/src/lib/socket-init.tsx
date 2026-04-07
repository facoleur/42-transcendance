"use client";

import { useSocketStore } from "@/stores/socket-store";
import { useEffect } from "react";

export function SocketInit() {
  const connect = useSocketStore((s) => s.connect);
  const disconnect = useSocketStore((s) => s.disconnect);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return null;
}
