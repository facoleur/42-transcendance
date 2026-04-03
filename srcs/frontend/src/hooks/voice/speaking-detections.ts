"use client";

import hark from "hark";
import { useEffect, useRef, useState } from "react";

export function useSpeakingDetection() {
  const [speaking, setSpeaking] = useState<Record<string, boolean>>({});

  function updateSpeaking(peerId: string, val: boolean) {
    setSpeaking((prev) => ({ ...prev, [peerId]: val }));
  }

  const harks = useRef<Map<string, ReturnType<typeof hark>>>(new Map());

  function track(peerId: string, stream: MediaStream) {
    const h = hark(stream, { threshold: -50 });
    h.on("speaking", () => updateSpeaking(peerId, true));
    h.on("stopped_speaking", () => updateSpeaking(peerId, false));
    harks.current.set(peerId, h);
  }

  function untrack(peerId: string) {
    harks.current.get(peerId)?.stop();
    harks.current.delete(peerId);
  }

  useEffect(() => {
    return () => harks.current.forEach((h) => h.stop());
  }, []);

  return { track, untrack, speaking };
}
