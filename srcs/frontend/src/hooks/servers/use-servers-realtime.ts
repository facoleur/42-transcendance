"use client";

import { useSocketStore } from "@/stores/socket-store";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useUserServers } from "./use-user-servers";

export function useServersRealtime() {
  const queryClient = useQueryClient();
  const connected = useSocketStore((s) => s.connected);
  const { data: servers = [] } = useUserServers();

  useEffect(() => {
    if (!connected || !servers.length) return;
    const { emit } = useSocketStore.getState();
    servers.forEach(({ id }) => emit("server:join", { serverId: id }));
  }, [connected, servers]);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.servers.joined() });

  useSocketEvent("server:added", invalidate);
  useSocketEvent("server:removed", invalidate);
  useSocketEvent("server:updated", invalidate);
  useSocketEvent("server:deleted", invalidate);
}
