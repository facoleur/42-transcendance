"use client";

import { queryKeys } from "@/services/query-keys";
import { useSocketStore } from "@/stores/socket-store";
import type { Friend } from "@/types/friend";
import type { UserStatus } from "@/types/user";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function useUserStatus(userId: string): UserStatus {
  return useSocketStore((s) => s.presences.get(userId) ?? "offline");
}

export function usePresence(currentUserId?: string) {
  const socket = useSocketStore.getState();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (currentUserId) {
      useSocketStore.getState().setPresence(currentUserId, "online");
    }

    const updateStatus = (userId: string, status: UserStatus) => {
      useSocketStore.getState().setPresence(userId, status);
    };

    const fetchFriendPresence = (friends: Friend[]) => {
      if (!friends.length) return;
      socket.emit(
        "presence:get",
        friends.map((f) => f.id),
        (statuses: Record<string, UserStatus>) => {
          Object.entries(statuses).forEach(([id, status]) =>
            updateStatus(id, status),
          );
        },
      );
    };

    const unsubOnline = socket.on("user:online", (payload) => {
      const { userId } = payload as { userId: string };
      updateStatus(userId, "online");
    });

    const unsubOffline = socket.on("user:offline", (payload) => {
      const { userId } = payload as { userId: string };
      updateStatus(userId, "offline");
    });

    const cached = queryClient.getQueryData<Friend[]>(queryKeys.friends.all());
    if (cached?.length) fetchFriendPresence(cached);

    const unsubCache = queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== "updated") return;
      const key = event.query.queryKey;
      if (key[0] !== "friends" || key.length !== 1) return;
      const friends = queryClient.getQueryData<Friend[]>(
        queryKeys.friends.all(),
      );
      if (friends?.length) fetchFriendPresence(friends);
    });

    return () => {
      unsubOnline();
      unsubOffline();
      unsubCache();
    };
  }, [socket, queryClient, currentUserId]);
}
