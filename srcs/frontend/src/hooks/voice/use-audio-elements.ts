"use client";

import { useRef } from "react";

export function useAudioElements() {
  const elements = useRef<Map<string, HTMLAudioElement>>(new Map());
  const deafened = useRef(false);
  const volume = useRef(1);

  function play(peerId: string, stream: MediaStream) {
    if (elements.current.has(peerId)) return;

    const el = document.createElement("audio");
    el.srcObject = stream;
    el.autoplay = true;
    el.muted = deafened.current;
    el.volume = volume.current;
    document.body.appendChild(el);
    elements.current.set(peerId, el);
    el.play().catch((err) =>
      console.warn("[audio] autoplay blocked for", peerId, err),
    );
  }

  function stop(peerId: string) {
    const el = elements.current.get(peerId);
    if (!el) return;
    el.pause();
    el.srcObject = null;
    el.remove();
    elements.current.delete(peerId);
  }

  function stopAll() {
    elements.current.forEach((_, peerId) => stop(peerId));
  }

  function setDeafened(value: boolean) {
    deafened.current = value;
    elements.current.forEach((el) => {
      el.muted = value;
    });
  }

  function setVolume(value: number) {
    volume.current = value;
    elements.current.forEach((el) => {
      el.volume = value;
    });
  }

  return { play, stop, stopAll, setDeafened, setVolume };
}
