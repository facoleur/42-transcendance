"use client";

import { channelQueries } from "@/services/queries/channels";
import { messageQueries } from "@/services/queries/messages";
import { queryKeys } from "@/services/query-keys";
import { useSocketStore } from "@/stores/socket-store";
import { Message } from "@/types/messages";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";

export function useMessages(channelId: string) {
  const queryClient = useQueryClient();
  const socket = useSocketStore.getState();
  const queryKey = queryKeys.messages.all(channelId);

  const query = useQuery({
    queryKey,
    queryFn: () => messageQueries.byChannel(channelId),
  });

  useEffect(() => {
    const unsub = socket.on("message:created", (payload) => {
      const message = payload as Message;
      if (message.channelId !== channelId) return;

      queryClient.setQueryData<Message[]>(queryKey, (old) => {
        if (!old) return [message];
        if (old.some((m) => m.id === message.id)) return old;
        return [...old, message];
      });
    });

    return () => unsub();
  }, [socket, channelId, queryClient, queryKey]);

  const sendMessage = useMutation({
    mutationFn: (content: string) =>
      channelQueries.sendMessage(channelId, content),
    onError: async (err) => {
      if (err instanceof Response && err.status === 403) {
        toast.error("This conversation is closed.");
      }
    },
  });

  return {
    messages: query.data ?? [],
    isLoading: query.isLoading,
    sendMessage: sendMessage.mutate,
  };
}
