"use client";

import "@/app/globals.css";
import { ServerRail } from "@/components/server-rail";
import { UserControlPanel } from "@/components/user-control-panel";
import useServers from "@/hooks/servers/use-servers";
import useSetup from "@/hooks/setup/use-setup";

type Props = {
  children: React.ReactNode;
  sidebar: React.ReactNode;
};

const channel = {
  id: "1",
  name: "Channel 1",
  users: [],
  
};

export default function ChannelsLayout({ children, sidebar }: Props) {
  const { data: servers } = useServers();
  const { data: setup, toggleMute, toggleDeafen } = useSetup();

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
              setup={setup}
              channel={channel}
              onToggleMute={toggleMute}
              onToggleDeafen={toggleDeafen}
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
