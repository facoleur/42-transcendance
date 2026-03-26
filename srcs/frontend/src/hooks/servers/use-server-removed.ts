"use client";

import { useSocketStore } from "@/lib/socket-store";
import { useEffect, useState } from "react";

export function useServerRemoved(serverId: string) {
  const socket = useSocketStore.getState();
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const unsub = socket.on("server:removed", (payload) => {
      const { serverId: eventServerId } = payload as { serverId: string };
      if (eventServerId === serverId) setRemoved(true);
    });
    return unsub;
  }, [socket, serverId]);

  return removed;
}
