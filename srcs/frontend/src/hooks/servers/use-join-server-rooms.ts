"use client";

import { useSocketStore } from "@/stores/socket-store";
import { useUserServers } from "./use-user-servers";
import { useEffect } from "react";

export function useJoinServerRooms() {
  const connected = useSocketStore((s) => s.connected);
  const { data: servers = [] } = useUserServers();

  useEffect(() => {
    if (!connected || !servers.length) return;
    const { emit } = useSocketStore.getState();
    servers.forEach(({ id }) => emit("server:join", { serverId: id }));
  }, [connected, servers]);
}
