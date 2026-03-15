"use client";

import { AppShell } from "@/components/app-shell";
import { UserControlPanel } from "@/components/user-control-panel";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import useSetup from "@/hooks/setup/use-setup";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { VoiceProvider, useVoice } from "@/lib/voice-context";
import { VoiceChannel } from "@/types/server";

type Props = {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  members: React.ReactNode;
};

function Layout({ children, sidebar }: Props) {
  const { data: servers } = useUserServers();
  const { data: setup } = useSetup();
  const { user, isLoading } = useRequireAuth();
  const {
    activeChannelId,
    activeChannelName,
    isMuted,
    isDeafened,
    leave,
    toggleMute,
    toggleDeafen,
  } = useVoice();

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

  return (
    <AppShell
      servers={servers ?? []}
      sidebar={sidebar}
      userControl={
        setup && (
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
          />
        )
      }
    >
      {children}
    </AppShell>
  );
}

export default function ChannelsLayout(props: Props) {
  return (
    <VoiceProvider>
      <Layout {...props} />
    </VoiceProvider>
  );
}
