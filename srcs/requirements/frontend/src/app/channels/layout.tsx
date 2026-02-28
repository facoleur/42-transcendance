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

export default function ChannelsLayout({ children, sidebar }: Props) {
  const { data: servers } = useServers();
  const { data: setup } = useSetup();

  return (
    <div className="flex h-full w-full">
      <div className="flex flex-col">
        <div className="flex flex-1 overflow-hidden">
          <div className="overflow-y-auto">
            <ServerRail servers={servers ?? []} />
          </div>
          <div className="w-60 overflow-y-auto">{sidebar}</div>
        </div>

        <div className="shrink-0">
          {setup && <UserControlPanel setup={setup} />}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
