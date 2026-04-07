"use client";

import { ServerRail } from "@/components/server/server-rail";
import { Button } from "@/components/ui/button";
import { BaseServer } from "@/types/server";
import { IconLayoutSidebar, IconX } from "@tabler/icons-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Props = {
  servers: BaseServer[];
  sidebar: React.ReactNode;
  userControl: React.ReactNode;
  children: React.ReactNode;
};

export function AppShell({ servers, sidebar, userControl, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setSidebarOpen(true);
  }, [pathname]);

  return (
    <>
      <div className="hidden h-full w-full gap-1 p-1 md:flex">
        <div className="flex flex-col">
          <div className="flex flex-1 gap-1 overflow-hidden">
            <div className="overflow-y-auto">
              <ServerRail servers={servers} />
            </div>
            <div className="bg-base-100 w-60 overflow-y-auto p-1">
              {sidebar}
            </div>
          </div>
          <div className="bg-base-100 outline-base-200 shrink-0 p-1 outline-4">
            {userControl}
          </div>
        </div>
        <div className="bg-base-100 flex flex-1 overflow-hidden p-1">
          {children}
        </div>
      </div>

      <div className="flex h-full w-full overflow-hidden md:hidden">
        <div className="m-1 shrink-0 overflow-y-auto">
          <ServerRail servers={servers} />
        </div>

        <div className="relative flex flex-1 overflow-hidden">
          {sidebarOpen && (
            <div
              className="absolute inset-0 z-10"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          <div
            className={`bg-base-100 absolute inset-y-0 left-0 z-20 flex w-60 flex-col transition-transform duration-200 ease-out ${
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex shrink-0 items-center justify-end p-1">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setSidebarOpen(false)}
                tooltip="Close"
              >
                <IconX />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-1">{sidebar}</div>
          </div>

          <div className="mr-1 mb-1 flex flex-1 flex-col gap-1 overflow-hidden">
            <div className="flex shrink-0 items-center gap-1 p-1">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setSidebarOpen(true)}
                tooltip="Menu"
              >
                <IconLayoutSidebar />
              </Button>
            </div>
            <div className="bg-base-100 flex-1 overflow-hidden p-1">
              {children}
            </div>
            <div className="bg-base-100 shrink-0 p-2">{userControl}</div>
          </div>
        </div>
      </div>
    </>
  );
}
