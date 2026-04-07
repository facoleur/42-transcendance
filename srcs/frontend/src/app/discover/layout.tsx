"use client";

import { ServerRail } from "@/components/server/server-rail";
import { UserControlPanel } from "@/components/user/user-control-panel";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useVoice } from "@/lib/voice-context";

type Props = {
  children: React.ReactNode;
  sidebar: React.ReactNode;
};

export default function DiscoverLayout({ children, sidebar }: Props) {
  const { data: servers } = useUserServers();
  const { user, isLoading } = useRequireAuth();

  const { channel, muted, deaf, leave, toggleMuted, toggleDeaf } = useVoice();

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

        <div className="border- bg-base-100 shrink-0 p-1 outline-4 outline-slate-200">
          <UserControlPanel user={user} presenceStatus={"online"} />
        </div>
      </div>

      <div className="bg-base-100 flex flex-1 overflow-hidden p-1">
        {children}
      </div>
    </div>
  );
}
