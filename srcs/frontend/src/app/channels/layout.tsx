"use client";

import { DesktopLayout } from "@/components/desktop-layout";
import { MobileLayout } from "@/components/mobile-layout";
import { UserControlPanel } from "@/components/user-control-panel";
import { useFriendsRealtime } from "@/hooks/friends/use-friends-realtime";
import { useServersRealtime } from "@/hooks/servers/use-servers-realtime";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import useSetup from "@/hooks/setup/use-setup";
import { usePresence } from "@/hooks/use-presence";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useVoice } from "@/lib/voice-context";
import { VoiceChannel } from "@/types/server";
import { useEffect, useState } from "react";

type Props = {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  members: React.ReactNode;
};

function Layout({ children, sidebar, members }: Props) {
  const { user, isLoading } = useRequireAuth();
  usePresence(user?.id);
  useFriendsRealtime();
  useServersRealtime();

  const { data: servers } = useUserServers();
  const { data: setup } = useSetup();
  const {
    activeChannelId,
    activeChannelName,
    isMuted,
    isDeafened,
    leave,
    toggleMute,
    toggleDeafen,
  } = useVoice();

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (isLoading || !user) return null;

  const activeVoiceChannel: VoiceChannel | undefined = activeChannelId
    ? {
        id: activeChannelId,
        name: activeChannelName ?? "",
        users: [],
        serverId: "",
        type: "voice",
      }
    : undefined;

  const controlPanel = setup ? (
    <UserControlPanel
      user={user}
      setup={{
        ...setup,
        isMicrophoneMuted: isMuted,
        isHeadphonesMuted: isDeafened,
      }}
      channel={activeVoiceChannel}
      onToggleMute={toggleMute}
      onToggleDeafen={toggleDeafen}
      onLeave={leave}
      presenceStatus={"online"}
    />
  ) : null;

  const sharedProps = {
    children,
    sidebar,
    members,
    servers: servers ?? [],
    controlPanel,
  };

  if (isMobile) {
    return <MobileLayout {...sharedProps} />;
  }

  return <DesktopLayout {...sharedProps} />;
}

export default function ChannelsLayout(props: Props) {
  return (
    // <VoiceProvider>
    <Layout {...props} />
    // </VoiceProvider>
  );
}
