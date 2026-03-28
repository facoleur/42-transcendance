"use client";

import { useVoiceChannel } from "@/hooks/voice/use-voice-channel";
import { createContext, useContext } from "react";

type VoiceContext = ReturnType<typeof useVoiceChannel>;

const VoiceContext = createContext<VoiceContext | null>(null);

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  return (
    <VoiceContext.Provider value={useVoiceChannel()}>
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoice() {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error("useVoice must be used inside VoiceProvider");
  return ctx;
}
