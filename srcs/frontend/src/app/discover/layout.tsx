"use client";

import { AppShell } from "@/components/app-shell";
import { UserControlPanel } from "@/components/user-control-panel";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import useSetup from "@/hooks/setup/use-setup";
import { useRequireAuth } from "@/hooks/use-require-auth";

type Props = {
  children: React.ReactNode;
  sidebar: React.ReactNode;
};

export default function DiscoverLayout({ children, sidebar }: Props) {
  const { data: servers } = useUserServers();
  const { data: setup, toggleMute, toggleDeafen } = useSetup();
  const { user, isLoading } = useRequireAuth();

  if (isLoading || !user) return null;

  return (
    <AppShell
      servers={servers ?? []}
      sidebar={sidebar}
      userControl={
        setup && (
          <UserControlPanel
            user={user}
            setup={setup}
            onToggleMute={toggleMute}
            onToggleDeafen={toggleDeafen}
          />
        )
      }
    >
      {children}
    </AppShell>
  );
}
