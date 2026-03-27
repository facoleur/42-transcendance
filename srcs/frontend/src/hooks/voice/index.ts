"use client";

import { useAuth } from "@/lib/auth-context";
import { useSocketStore } from "@/lib/socket-store";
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

type JoinPayload = {
  channelId: string;
  serverId: string;
  peerId: string;
  username: string;
  avatarUrl: string;
};
type LeavePayload = { channelId: string; serverId: string; peerId: string };

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useVoiceChannel() {
  const { user } = useAuth();
  const { send, on } = useSocketStore.getState();
  const audio = useAudioElements();
  const speaking = useSpeakingDetection();

  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const peer = useRef<Peer | null>(null);
  const localStream = useRef<MediaStream | null>(null);
  const calls = useRef<Map<string, MediaConnection>>(new Map());
  const activeChannel = useRef<{ id: string; serverId: string } | null>(null);

  const [channelId, setChannelId] = useState<string | null>(null);
  const [channelName, setChannelName] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [participants, setParticipants] = useState<VoiceParticipant[]>([]);

  // ─── Socket listeners ──────────────────────────────────────────────────────

  useEffect(() => {
    const offJoin = on("voice:join", (raw) => {
      const data = raw as JoinPayload;
      if (data.channelId !== activeChannel.current?.id) return;
      if (
        !localStream.current ||
        !peer.current ||
        calls.current.has(data.peerId)
      )
        return;

      setParticipants((prev) =>
        prev.some((p) => p.peerId === data.peerId)
          ? prev
          : [
              ...prev,
              {
                peerId: data.peerId,
                username: data.username,
                avatarUrl: data.avatarUrl,
                isSpeaking: false,
              },
            ],
      );

      const call = peer.current.call(data.peerId, localStream.current, {
        metadata: { username: userRef.current?.username ?? "Unknown" },
      });
      call.on("stream", (stream) => {
        audio.play(data.peerId, stream);
        speaking.track(data.peerId, stream);
      });
      call.on("close", () => {
        audio.stop(data.peerId);
        speaking.untrack(data.peerId);
        setParticipants((prev) => prev.filter((p) => p.peerId !== data.peerId));
      });
      calls.current.set(data.peerId, call);
    });

    const offLeave = on("voice:leave", (raw) => {
      const data = raw as LeavePayload;
      if (data.channelId !== activeChannel.current?.id) return;
      audio.stop(data.peerId);
      calls.current.delete(data.peerId);
      setParticipants((prev) => prev.filter((p) => p.peerId !== data.peerId));
    });

    return () => {
      offJoin();
      offLeave();
    };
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
      port: Number(location.port) || (location.protocol === "https:" ? 443 : 80),
      path: "/peerjs",
      secure: location.protocol === "https:",
    });
    peer.current = p;

    p.on("open", (myPeerId) => {
      const username = userRef.current?.username ?? "Unknown";
      activeChannel.current = { id, serverId };
      setChannelId(id);
      setChannelName(name);
      setParticipants([
        { peerId: myPeerId, username, avatarUrl: "", isSpeaking: false },
      ]);

      speaking.track(myPeerId, stream);
      speaking.start((speakingMap) => {
        setParticipants((prev) =>
          prev.map((p) =>
            speakingMap[p.peerId] !== undefined &&
            speakingMap[p.peerId] !== p.isSpeaking
              ? { ...p, isSpeaking: speakingMap[p.peerId] }
              : p,
          ),
        );
      });

      send("voice:join", {
        channelId: id,
        serverId,
        peerId: myPeerId,
        username,
        avatarUrl: "",
      });
    });

    // Incoming call from someone already in the channel
    p.on("call", (call) => {
      setParticipants((prev) =>
        prev.some((p) => p.peerId === call.peer)
          ? prev
          : [
              ...prev,
              {
                peerId: call.peer,
                username: call.metadata?.username ?? "Unknown",
                avatarUrl: "",
                isSpeaking: false,
              },
            ],
      );
      call.answer(localStream.current!);
      call.on("stream", (stream) => {
        audio.play(call.peer, stream);
        speaking.track(call.peer, stream);
      });
      call.on("close", () => {
        audio.stop(call.peer);
        speaking.untrack(call.peer);
        setParticipants((prev) => prev.filter((p) => p.peerId !== call.peer));
      });
      calls.current.set(call.peer, call);
    });

    p.on("error", (err) =>
      console.error("[voice] PeerJS error:", err.type, err),
    );
  }

  // ─── Leave ────────────────────────────────────────────────────────────────

  function leave() {
    if (!activeChannel.current) return;

    send("voice:leave", {
      channelId: activeChannel.current.id,
      serverId: activeChannel.current.serverId,
      peerId: peer.current?.id,
    });

    peer.current?.destroy();
    peer.current = null;
    localStream.current?.getTracks().forEach((t) => t.stop());
    localStream.current = null;
    calls.current.clear();
    audio.stopAll();
    speaking.stop();

    activeChannel.current = null;
    setParticipants([]);
    setChannelId(null);
    setChannelName(null);
    setIsMuted(false);
    setIsDeafened(false);
  }

  // ─── Cleanup on tab / window close ────────────────────────────────────────

  useEffect(() => {
    const handleUnload = () => leave();
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  // ─── Mute / Deafen ────────────────────────────────────────────────────────

  function toggleMute() {
    const track = localStream.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setIsMuted(!track.enabled);
  }

  function toggleDeafen() {
    const next = !isDeafened;
    audio.setDeafened(next);
    setIsDeafened(next);
  }

  // ─── Server room ──────────────────────────────────────────────────────────

  const joinServerRoom = (serverId: string) =>
    send("server:join", { serverId });
  const leaveServerRoom = (serverId: string) =>
    send("server:leave", { serverId });

  return {
    activeChannelId: channelId,
    activeChannelName: channelName,
    isMuted,
    isDeafened,
    participants,
    join,
    leave,
    toggleMute,
    toggleDeafen,
    joinServerRoom,
    leaveServerRoom,
  };
}
