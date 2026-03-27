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
  // setParticipants: (value: VoiceParticipant[]) => void;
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
  // setParticipants: (value) => set({ participants: value }),
  // setParticipants: (fn: (prev: VoiceParticipant[]) => VoiceParticipant[]) => void,
  setParticipants: (fn) =>
    set((prev) => ({ participants: fn(prev.participants) })),

  muted: false,
  deaf: false,
  volume: 1,

  setMuted: (value) => {
    console.log("hey muted");
    return set({ muted: value });
  },
  setDeaf: (value) => {
    console.log("hey deaf");
    return set({ deaf: value });
  },
  setVolume: (value) => {
    console.log("hey vol");
    return set({ volume: value });
  },
}));

export { useAudioStore };
