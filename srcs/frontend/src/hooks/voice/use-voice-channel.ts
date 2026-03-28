"use client";

import { useAudioStore, VoiceParticipant } from "@/lib/audio-store";
import { useAuth } from "@/lib/auth-context";
import { useSocketStore } from "@/lib/socket-store";
import Peer, { MediaConnection } from "peerjs";
import { useEffect, useRef } from "react";
import { useSpeakingDetection } from "./speaking-detections";
import { useAudioElements } from "./use-audio-elements";

type JoinPayload = {
  channelId: string;
  serverId: string;
  peerId: string;
  username: string;
  avatarUrl: string;
};

type LeavePayload = { channelId: string; serverId: string; peerId: string };

export function useVoiceChannel() {
  const { user } = useAuth();
  const { send, on } = useSocketStore.getState();
  const audio = useAudioElements();
  const { speaking, track, untrack } = useSpeakingDetection();

  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const peer = useRef<Peer | null>(null);
  const localStream = useRef<MediaStream | null>(null);
  const calls = useRef<Map<string, MediaConnection>>(new Map());
  const activeChannel = useRef<{ id: string; serverId: string } | null>(null);

  const {
    channel,
    participants,
    setChannel,
    setParticipants,

    muted,
    deaf,
    volume,
    setMuted,
    setDeaf,
    setVolume,
  } = useAudioStore();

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

      setParticipants((prev: VoiceParticipant[]) =>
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
        track(data.peerId, stream);
      });
      call.on("close", () => {
        audio.stop(data.peerId);
        untrack(data.peerId);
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

  async function join(id: string, name: string, serverId: string) {
    new Audio("/join.mp3").play().catch(() => {});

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
    localStream.current.getAudioTracks()[0].enabled = !muted;

    const p = new Peer({
      host: location.hostname,
      port:
        Number(location.port) || (location.protocol === "https:" ? 443 : 80),
      path: "/peerjs",
      secure: location.protocol === "https:",
    });
    peer.current = p;

    p.on("open", (myPeerId) => {
      const username = userRef.current?.username ?? "Unknown";
      activeChannel.current = { id, serverId };
      setChannel({
        id,
        name,
      });
      setParticipants(() => [
        { peerId: myPeerId, username, avatarUrl: "", isSpeaking: false },
      ]);

      track(myPeerId, stream);

      send("voice:join", {
        channelId: id,
        serverId,
        peerId: myPeerId,
        username,
        avatarUrl: "",
      });
    });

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
        track(call.peer, stream);
      });
      call.on("close", () => {
        audio.stop(call.peer);
        untrack(call.peer);
        setParticipants((prev) => prev.filter((p) => p.peerId !== call.peer));
      });
      calls.current.set(call.peer, call);
    });

    p.on("error", (err) =>
      console.error("[voice] PeerJS error:", err.type, err),
    );
  }

  function leave() {
    new Audio("/leave.mp3").play().catch(() => {});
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
    // speaking.stop();

    activeChannel.current = null;
    setParticipants(() => []);
    setChannel(null);
    // setChannelId(null);
    // setChannelName(null);
    setMuted(false);
    setDeaf(false);
  }

  useEffect(() => {
    const handleUnload = () => leave();
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  function toggleMuted() {
    const next = !muted;
    setMuted(next);
    const track = localStream.current?.getAudioTracks()[0];
    if (track) track.enabled = !next;
  }

  function toggleDeaf() {
    const next = !deaf;
    audio.setDeafened(next);
    setDeaf(next);
  }

  function changeVolume(value: number) {
    setVolume(value);
    audio.setVolume(value);
    setVolume(value);
  }

  const joinServerRoom = (serverId: string) =>
    send("server:join", { serverId });
  const leaveServerRoom = (serverId: string) =>
    send("server:leave", { serverId });

  return {
    channel,
    muted,
    deaf,
    volume,
    participants,
    speaking,
    join,
    leave,

    toggleMuted,
    toggleDeaf,
    changeVolume,

    joinServerRoom,
    leaveServerRoom,
  };
}
