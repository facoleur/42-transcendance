"use client";

import logger from "@/lib/logger";
import { useSocketContext } from "@/lib/socket-context";
import { channelQueries } from "@/services/queries/channels";
import { messageQueries } from "@/services/queries/messages";
import { queryKeys } from "@/services/query-keys";
import { Message, UseMessagesHookReturn } from "@/types/messages";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function useChannelMessages(channelId: string): UseMessagesHookReturn {
  const queryClient = useQueryClient();
  const socket = useSocketContext();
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

    return () => {
      unsub();
    };
  }, [socket, channelId, queryClient, queryKey]);

  const sendMessage = (content: string) => {
    channelQueries.sendMessage(channelId, content);
    // logger.debug(
    //   `Sent message to channel: ${channelId} with content: ${content}`,
    // );
    // socket.send("message:send", { channelId, content });
  };

  console.log("isConnected", socket.connected);

  return {
    messages: query.data ?? [],
    isLoading: query.isLoading,
    sendMessage,
    isConnected: socket.connected,
  };
}
