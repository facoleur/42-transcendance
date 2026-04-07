"use client";

import { ServerRail } from "@/components/server/server-rail";
import { BaseServer } from "@/types/server";
import { usePathname } from "next/navigation";

type Props = {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  members: React.ReactNode;
  servers: BaseServer[];
  controlPanel: React.ReactNode;
};

export function DesktopLayout({
  children,
  sidebar,
  members,
  servers,
  controlPanel,
}: Props) {
  const pathname = usePathname();

  console.log(pathname);

  return (
    <div className="flex h-full w-full gap-1 p-1">
      <div className="flex flex-col">
        <div className="flex flex-1 gap-1 overflow-hidden">
          <div className="overflow-y-auto">
            <ServerRail servers={servers} />
          </div>
          <div className="bg-base-100 w-60 overflow-y-auto p-1">{sidebar}</div>
        </div>
        <div className="bg-base-100 outline-base-200 shrink-0 p-1 outline-4">
          {controlPanel}
        </div>
      </div>
      <div className="bg-base-100 flex min-h-0 flex-1 flex-col p-1">
        {children}
      </div>
      {pathname !== "/channels/me" && (
        <div className="bg-base-100 flex overflow-hidden p-1">{members}</div>
      )}
    </div>
  );
}
