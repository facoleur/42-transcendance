"use client";

import { useSocketEvent } from "@/hooks/use-socket-event";
import { useState } from "react";

export function useServerRemoved(serverId: string) {
  const [removed, setRemoved] = useState(false);

  useSocketEvent("server:removed", (payload) => {
    const { serverId: eventServerId } = payload as { serverId: string };
    if (eventServerId === serverId) setRemoved(true);
  });

  return removed;
}
