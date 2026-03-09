"use client";

import "@/app/globals.css";
import { ServerRail } from "@/components/server-rail";
import { UserControlPanel } from "@/components/user-control-panel";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import useSetup from "@/hooks/setup/use-setup";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { VoiceChannel } from "@/types/server";

type Props = {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  members: React.ReactNode;
};

const channel: VoiceChannel = {
  id: "1",
  name: "Channel 1",
  users: [],
  serverId: "1",
  type: "voice",
};

export default function ChannelsLayout({ children, sidebar, members }: Props) {
  const { data: servers } = useUserServers();
  const { data: setup, toggleMute, toggleDeafen } = useSetup();

  const { user, isLoading } = useRequireAuth();

  if (isLoading || !user) return null;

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
              setup={setup}
              channel={channel}
              onToggleMute={toggleMute}
              onToggleDeafen={toggleDeafen}
            />
          )}
        </div>
      </div>
      <div className="bg-base-100 flex-1 p-1">{children}</div>
      <div className="bg-base-100 flex overflow-hidden p-1">{members}</div>
    </div>
  );
}
