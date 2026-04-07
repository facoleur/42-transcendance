"use client";

import { useSocketStore } from "@/stores/socket-store";
import { useEffect, useRef } from "react";

export function useSocketEvent(
  event: string,
  handler: (payload: unknown) => void,
) {
  const socket = useSocketStore.getState();
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    return socket.on(event, (payload) => handlerRef.current(payload));
  }, [socket, event]);
}
