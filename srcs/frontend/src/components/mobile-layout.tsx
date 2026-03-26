"use client";

import { ServerRail } from "@/components/server-rail";
import { Button } from "@/components/ui/button";
import { BaseServer } from "@/types/server";
import { IconMenu2, IconUsers } from "@tabler/icons-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Props = {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  members: React.ReactNode;
  servers: BaseServer[];
  controlPanel: React.ReactNode;
};

export function MobileLayout({
  children,
  sidebar,
  members,
  servers,
  controlPanel,
}: Props) {
  const pathname = usePathname();
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMembers, setShowMembers] = useState(false);

  useEffect(() => {
    const segments = pathname.split("/").filter(Boolean);
    const isChannelOpen = segments.length > 2;
    setShowSidebar(!isChannelOpen);
    setShowMembers(false);
  }, [pathname]);

  console.log("showMembers: ", showMembers);
  console.log("showSidebar: ", showSidebar);

  return (
    <div className="flex h-full w-full flex-col p-1">
      <div className="flex min-h-0 flex-1 gap-1">
        {/* ServerRail always visible on the left */}
        <div className="max-w-16 overflow-y-auto">
          <ServerRail servers={servers} />
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-1">
          <div className="bg-base-100 flex h-fit flex-row justify-between">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowSidebar((prev) => !prev)}
            >
              <IconMenu2 />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowMembers((m) => !m)}
            >
              <IconUsers />
            </Button>
          </div>

          {showSidebar && (
            <div className="flex min-h-0 w-full flex-1 flex-col">
              <div className="bg-base-100 w-full flex-1 overflow-y-auto p-1">
                {sidebar}
              </div>
            </div>
          )}

          {!showSidebar && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="bg-base-100 flex shrink-0 items-center justify-between p-1"></div>

              {showMembers ? (
                <div className="bg-base-100 flex-1 overflow-y-auto p-1">
                  {members}
                </div>
              ) : (
                <div className="bg-base-100 flex min-h-0 flex-1 flex-col p-1">
                  {children}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="bg-base-100 outline-base-200 mb-4 shrink-0 p-1 outline-4">
        {controlPanel}
      </div>
    </div>
  );
}
