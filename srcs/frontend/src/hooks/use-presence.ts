"use client";

import { useSocketStore } from "@/lib/socket-store";
import { queryKeys } from "@/services/query-keys";
import type { ChannelMessage } from "@/types/dm";
import type { Friend } from "@/types/friend";
import type { ServerMember } from "@/types/server";
import type { UserStatus } from "@/types/user";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

// Module-level cache so socket events are never lost to React Query timing races.
// Populated immediately when events arrive; read by queryFns on their next resolve.
const presenceCache = new Map<string, UserStatus>();

export function getPresenceStatus(userId: string): UserStatus {
  return presenceCache.get(userId) ?? "offline";
}

export function usePresence() {
  const socket = useSocketStore.getState();
  const queryClient = useQueryClient();
  // const [ownStatus, setOwnStatus] = useState<UserStatus>("online");

  useEffect(() => {
    // Handler shared by both "user:online" and "user:offline"
    const updateStatus = (userId: string, status: UserStatus) => {
      presenceCache.set(userId, status);

      // 1. Update in friends list
      queryClient.setQueryData<Friend[]>(queryKeys.friends.all(), (old) => {
        if (!old) return old;
        return old.map((f) => (f.id === userId ? { ...f, status } : f));
      });

      // 2. Update in DMs list
      queryClient.setQueryData<ChannelMessage[]>(queryKeys.dms.all(), (old) => {
        if (!old) return old;
        return old.map((dm) =>
          String(dm.recipientId) === userId
            ? { ...dm, recipientStatus: status }
            : dm,
        );
      });

      // 3. Update in every cached server member list
      // queryKeys.servers.members(serverId) keys look like ["servers", serverId, "members"]
      // We iterate all cached queries and patch any that match the members shape
      queryClient.setQueriesData<ServerMember[]>(
        { queryKey: ["servers"], exact: false },
        (old) => {
          if (!old || !Array.isArray(old)) return old;
          // Only patch if the array items have a "status" field (member lists do, joined-servers don't)
          if (old.length > 0 && !("status" in old[0])) return old;
          return old.map((m) => (m.id === userId ? { ...m, status } : m));
        },
      );
    };

    const unsubOnline = socket.on("user:online", (payload) => {
      const { userId } = payload as { userId: string };
      updateStatus(userId, "online");
      // if (userId === currentUserId) setOwnStatus("online");
    });

    const unsubOffline = socket.on("user:offline", (payload) => {
      const { userId } = payload as { userId: string };
      updateStatus(userId, "offline");
      // if (userId === currentUserId) setOwnStatus("offline");
    });

    const friends = queryClient.getQueryData<Friend[]>(queryKeys.friends.all());
    if (friends?.length) {
      const friendIds = friends.map((f) => f.id);
      socket.emit(
        "presence:get",
        friendIds,
        (statuses: Record<string, UserStatus>) => {
          Object.entries(statuses).forEach(([id, status]) => {
            updateStatus(id, status);
          });
        },
      );
    }

    return () => {
      unsubOnline();
      unsubOffline();
    };
    // }, [socket, queryClient, currentUserId]);
  }, [socket, queryClient]);

  // return { ownStatus };
}
