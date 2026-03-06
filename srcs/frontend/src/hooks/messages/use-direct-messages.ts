"use client";

import { useSocketContext } from "@/lib/socket-context";
import { messageQueries } from "@/services/queries/messages";
import { queryKeys } from "@/services/query-keys";
import { Message, UseMessagesHookReturn } from "@/types/messages";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function useDirectMessages(recipientId: string): UseMessagesHookReturn {
  const queryClient = useQueryClient();
  const socket = useSocketContext();
  const queryKey = queryKeys.dms.detail(recipientId);

  const query = useQuery({
    queryKey,
    queryFn: () => messageQueries.byDm(recipientId),
  });

  useEffect(() => {
    const room = `dm:${recipientId}`;
    socket.send("join_room", { room });

    const unsub = socket.on("message:new", (payload) => {
      const message = payload as Message;

      queryClient.setQueryData<Message[]>(queryKey, (old) => {
        if (!old) return [message];
        if (old.some((m) => m.id === message.id)) return old;
        return [...old, message];
      });
    });

    return () => {
      socket.send("leave_room", { room });
      unsub();
    };
  }, [socket, recipientId, queryClient, queryKey]);

  const sendMessage = (content: string) => {
    socket.send("message:send", {
      recipientId,
      content,
    });
  };

  return {
    messages: query.data ?? [],
    isLoading: query.isLoading,
    sendMessage,
    isConnected: socket.connected,
  };
}
