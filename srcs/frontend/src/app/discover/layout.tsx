"use client";

import "@/app/globals.css";
import { ServerRail } from "@/components/server-rail";
import { UserControlPanel } from "@/components/user-control-panel";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import useSetup from "@/hooks/setup/use-setup";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useVoice } from "@/lib/voice-context";
import { VoiceChannel } from "@/types/server";

type Props = {
  children: React.ReactNode;
  sidebar: React.ReactNode;
};

export default function ChannelsLayout({ children, sidebar }: Props) {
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
    <div className="flex h-full w-full gap-1 p-1">
      <div className="flex flex-col">
        <div className="flex flex-1 gap-1 overflow-hidden">
          <div className="overflow-y-auto">
            <ServerRail servers={servers ?? []} />
          </div>
          <div className="bg-base-100 w-60 overflow-y-auto p-1">{sidebar}</div>
        </div>

        <div className="border- bg-base-100 shrink-0 p-1 outline-4 outline-white">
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

      <div className="bg-base-100 flex flex-1 overflow-hidden p-1">
        {children}
      </div>
    </div>
  );
}
