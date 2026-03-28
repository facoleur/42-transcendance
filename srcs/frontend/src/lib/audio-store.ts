import { create } from "zustand";

export type ActiveVoiceChannel = {
  id: string;
  name: string;
} | null;

export type VoiceParticipant = {
  peerId: string;
  username: string;
  avatarUrl: string;
  isSpeaking: boolean;
};

type AudioStore = {
  channel: ActiveVoiceChannel;
  participants: VoiceParticipant[];
  setChannel: (value: ActiveVoiceChannel) => void;
  setParticipants: (
    fn: (prev: VoiceParticipant[]) => VoiceParticipant[],
  ) => void;

  muted: boolean;
  deaf: boolean;
  volume: number;

  setMuted: (value: boolean) => void;
  setDeaf: (value: boolean) => void;
  setVolume: (value: number) => void;
};

const useAudioStore = create<AudioStore>((set, get) => ({
  channel: null,
  setChannel: (value) => {
    console.log("settin' channel...");
    return set({
      channel: value,
    });
  },

  participants: [],
  setParticipants: (fn) =>
    set((prev) => ({ participants: fn(prev.participants) })),

  muted: false,
  deaf: false,
  volume: 1,

  setMuted: (value) => set({ muted: value }),
  setDeaf: (value) => set({ deaf: value }),
  setVolume: (value) => set({ volume: value }),
}));

export { useAudioStore };
