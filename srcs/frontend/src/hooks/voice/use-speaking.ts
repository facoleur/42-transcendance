"use client";

import { useRef } from "react";

/**
 * Detects when participants are speaking via Web Audio API AnalyserNode.
 * Poll interval calls onUpdate with a map of { peerId: isSpeaking }.
 */
export function useSpeakingDetection() {
  const ctx = useRef<AudioContext | null>(null);
  const analysers = useRef<Map<string, AnalyserNode>>(new Map());
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);
  const onUpdateRef = useRef<
    ((speaking: Record<string, boolean>) => void) | null
  >(null);

  function track(peerId: string, stream: MediaStream) {
    if (!ctx.current) ctx.current = new AudioContext();
    const analyser = ctx.current.createAnalyser();
    ctx.current.createMediaStreamSource(stream).connect(analyser);
    analysers.current.set(peerId, analyser);
  }

  function untrack(peerId: string) {
    analysers.current.delete(peerId);
  }

  function start(onUpdate: (speaking: Record<string, boolean>) => void) {
    onUpdateRef.current = onUpdate;
    if (poll.current) return;
    const buf = new Uint8Array(256);
    poll.current = setInterval(() => {
      const result: Record<string, boolean> = {};
      analysers.current.forEach((analyser, peerId) => {
        analyser.getByteFrequencyData(buf);
        result[peerId] = buf.reduce((s, v) => s + v, 0) / buf.length > 10;
      });
      onUpdateRef.current?.(result);
    }, 100);
  }

  function stop() {
    if (poll.current) {
      clearInterval(poll.current);
      poll.current = null;
    }
    ctx.current?.close();
    ctx.current = null;
    analysers.current.clear();
    onUpdateRef.current = null;
  }

  return { track, untrack, start, stop };
}
