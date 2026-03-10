"use client";

import { useAuth } from "@/lib/auth-context";
import { useSocketContext } from "@/lib/socket-context";
import Peer, { MediaConnection } from "peerjs";
import { useEffect, useRef, useState } from "react";
import { useAudioElements } from "./use-audio-elements";
import { useSpeakingDetection } from "./use-speaking";

// ─── Types ────────────────────────────────────────────────────────────────────

export type VoiceParticipant = {
  peerId: string;
  username: string;
  avatarUrl: string;
  isSpeaking: boolean;
};

/** channelId → participants in that channel */
export type VoicePresence = Record<string, VoiceParticipant[]>;

type JoinPayload  = { channelId: string; serverId: string; peerId: string; username: string; avatarUrl: string };
type LeavePayload = { channelId: string; serverId: string; peerId: string };

// ─── Presence helpers ─────────────────────────────────────────────────────────

function addParticipant(prev: VoicePresence, channelId: string, p: VoiceParticipant): VoicePresence {
  const list = prev[channelId] ?? [];
  if (list.some((x) => x.peerId === p.peerId)) return prev;
  return { ...prev, [channelId]: [...list, p] };
}

function removeParticipant(prev: VoicePresence, channelId: string, peerId: string): VoicePresence {
  return { ...prev, [channelId]: (prev[channelId] ?? []).filter((p) => p.peerId !== peerId) };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useVoiceChannel() {
  const { user } = useAuth();
  const { send, on } = useSocketContext();
  const audio = useAudioElements();
  const speaking = useSpeakingDetection();

  // Keep user in a ref so socket listeners always see the latest value
  const userRef = useRef(user);
  useEffect(() => { userRef.current = user; }, [user]);

  const peer          = useRef<Peer | null>(null);
  const localStream   = useRef<MediaStream | null>(null);
  const calls         = useRef<Map<string, MediaConnection>>(new Map());
  const activeChannel = useRef<{ id: string; serverId: string } | null>(null);

  const [channelId,   setChannelId]   = useState<string | null>(null);
  const [channelName, setChannelName] = useState<string | null>(null);
  const [isMuted,     setIsMuted]     = useState(false);
  const [presence,    setPresence]    = useState<VoicePresence>({});

  // ─── Global socket listeners ───────────────────────────────────────────────
  // Always active so we receive voice presence for channels we're not in.

  useEffect(() => {
    const offJoin = on("voice:join", (raw) => {
      const data = raw as JoinPayload;

      // Update presence for everyone (even channels we're not in)
      setPresence((prev) =>
        addParticipant(prev, data.channelId, { peerId: data.peerId, username: data.username, avatarUrl: data.avatarUrl, isSpeaking: false }),
      );

      // If we're in this channel, call the new participant
      if (data.channelId !== activeChannel.current?.id) return;
      if (!localStream.current || !peer.current || calls.current.has(data.peerId)) return;

      const call = peer.current.call(data.peerId, localStream.current, {
        metadata: { username: userRef.current?.username ?? "Unknown" },
      });
      call.on("stream", (stream) => audio.play(data.peerId, stream));
      call.on("close",  () => { audio.stop(data.peerId); setPresence((prev) => removeParticipant(prev, data.channelId, data.peerId)); });
      calls.current.set(data.peerId, call);
    });

    const offLeave = on("voice:leave", (raw) => {
      const data = raw as LeavePayload;
      setPresence((prev) => removeParticipant(prev, data.channelId, data.peerId));
      audio.stop(data.peerId);
      calls.current.delete(data.peerId);
    });

    return () => { offJoin(); offLeave(); };
  }, []);

  // ─── Join ─────────────────────────────────────────────────────────────────

  async function join(id: string, name: string, serverId: string) {
    if (activeChannel.current?.id === id) return;
    if (activeChannel.current) leave();

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      console.error("[voice] microphone access denied");
      return;
    }
    localStream.current = stream;

    const p = new Peer({
      host: location.hostname,
      port: Number(location.port) || 80,
      path: "/peerjs",
      secure: location.protocol === "https:",
    });
    peer.current = p;

    p.on("open", (myPeerId) => {
      const username = userRef.current?.username ?? "Unknown";
      activeChannel.current = { id, serverId };
      setChannelId(id);
      setChannelName(name);

      // Add ourselves to presence
      setPresence((prev) => addParticipant(prev, id, { peerId: myPeerId, username, avatarUrl: "", isSpeaking: false }));

      // Track our own mic for speaking detection
      speaking.track(myPeerId, stream);
      speaking.start((speakingMap) => {
        setPresence((prev) => {
          const channelId = activeChannel.current?.id;
          if (!channelId || !prev[channelId]) return prev;
          const updated = prev[channelId].map((p) =>
            speakingMap[p.peerId] !== undefined && speakingMap[p.peerId] !== p.isSpeaking
              ? { ...p, isSpeaking: speakingMap[p.peerId] }
              : p,
          );
          return { ...prev, [channelId]: updated };
        });
      });

      send("voice:join", { channelId: id, serverId, peerId: myPeerId, username, avatarUrl: "" });
    });

    // Incoming call from someone already in the channel
    p.on("call", (call) => {
      const callerName = call.metadata?.username ?? "Unknown";
      setPresence((prev) => addParticipant(prev, id, { peerId: call.peer, username: callerName, avatarUrl: "", isSpeaking: false }));
      call.answer(localStream.current!);
      call.on("stream", (stream) => { audio.play(call.peer, stream); speaking.track(call.peer, stream); });
      call.on("close",  () => { audio.stop(call.peer); speaking.untrack(call.peer); setPresence((prev) => removeParticipant(prev, id, call.peer)); });
      calls.current.set(call.peer, call);
    });

    p.on("error", (err) => console.error("[voice] PeerJS error:", err.type, err));
  }

  // ─── Leave ────────────────────────────────────────────────────────────────

  function leave() {
    if (!activeChannel.current) return;

    send("voice:leave", {
      channelId: activeChannel.current.id,
      serverId:  activeChannel.current.serverId,
      peerId:    peer.current?.id,
    });

    peer.current?.destroy();         peer.current = null;
    localStream.current?.getTracks().forEach((t) => t.stop());
    localStream.current = null;
    calls.current.clear();
    audio.stopAll();
    speaking.stop();

    setPresence((prev) => ({ ...prev, [activeChannel.current!.id]: [] }));
    activeChannel.current = null;
    setChannelId(null);
    setChannelName(null);
    setIsMuted(false);
  }

  // ─── Mute ─────────────────────────────────────────────────────────────────

  function toggleMute() {
    const track = localStream.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setIsMuted(!track.enabled);
  }

  // ─── Server room (for global presence while browsing a server) ────────────

  const joinServerRoom  = (serverId: string) => send("server:join",  { serverId });
  const leaveServerRoom = (serverId: string) => send("server:leave", { serverId });

  return {
    activeChannelId:   channelId,
    activeChannelName: channelName,
    isMuted,
    presence,
    join,
    leave,
    toggleMute,
    joinServerRoom,
    leaveServerRoom,
  };
}
