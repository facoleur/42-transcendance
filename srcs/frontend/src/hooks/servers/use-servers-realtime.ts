"use client";

import { useSocketEvent } from "@/hooks/use-socket-event";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";

export function useServersRealtime() {
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.servers.joined() });

  useSocketEvent("server:added", invalidate);
  useSocketEvent("server:removed", invalidate);
  useSocketEvent("server:updated", invalidate);
  useSocketEvent("server:deleted", invalidate);
}
