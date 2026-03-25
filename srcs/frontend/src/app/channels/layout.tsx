"use client";

import { AppShell } from "@/components/app-shell";
import { UserControlPanel } from "@/components/user-control-panel";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import useSetup from "@/hooks/setup/use-setup";
import { useFriendsRealtime } from "@/hooks/friends/use-friends-realtime";
import { useServersRealtime } from "@/hooks/servers/use-servers-realtime";
import { usePresence } from "@/hooks/use-presence";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { VoiceProvider, useVoice } from "@/lib/voice-context";
import { VoiceChannel } from "@/types/server";
import { ServerRail } from "@/components/server-rail";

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
    <div className="flex h-full w-full gap-1 p-1">
      <div className="flex flex-col">
        <div className="flex flex-1 gap-1 overflow-hidden">
          <div className="overflow-y-auto">
            <ServerRail servers={servers ?? []} />
          </div>
          <div className="bg-base-100 w-60 overflow-y-auto p-1">{sidebar}</div>
        </div>
        <div className="bg-base-100 outline-base-200 shrink-0 p-1 outline-4">
          {setup && (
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
          )}
        </div>
      </div>
      <div className="bg-base-100 flex min-h-0 flex-1 flex-col p-1">
        {children}
      </div>
      <div className="bg-base-100 flex overflow-hidden p-1">{members}</div>
    </div>
  );
}

export default function ChannelsLayout(props: Props) {
  return (
    // <VoiceProvider>
      <Layout {...props} />
    // </VoiceProvider>
  );
}
