"use client";

import { useSocketStore } from "@/lib/socket-store";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function useServersRealtime() {
  const socket = useSocketStore.getState();
  const queryClient = useQueryClient();

  useEffect(() => {
    const invalidate = () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.joined() });

    const unsubAdded = socket.on("server:added", invalidate);
    const unsubRemoved = socket.on("server:removed", invalidate);
    const unsubUpdated = socket.on("server:updated", invalidate);
    const unsubDeleted = socket.on("server:deleted", invalidate);

    return () => {
      unsubAdded();
      unsubRemoved();
      unsubUpdated();
      unsubDeleted();
    };
  }, [socket, queryClient]);
}
