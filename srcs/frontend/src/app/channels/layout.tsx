"use client";

import { DesktopLayout } from "@/components/layout/desktop-layout";
import { MobileLayout } from "@/components/layout/mobile-layout";
import { Loading } from "@/components/ui/loading";
import { UserControlPanel } from "@/components/user/user-control-panel";
import { useFriendsRealtime } from "@/hooks/friends/use-friends-realtime";
import { useJoinServerRooms } from "@/hooks/servers/use-join-server-rooms";
import { useServersRealtime } from "@/hooks/servers/use-servers-realtime";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import { usePresence } from "@/hooks/use-presence";
import { useRequireAuth } from "@/hooks/use-require-auth";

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
  useJoinServerRooms();

  const { data: servers = [] } = useUserServers();

  if (isLoading || !user)
    return (
      <div className="h-full w-full items-center justify-center">
        <Loading size={32} />
      </div>
    );

  const controlPanel = (
    <UserControlPanel user={user} presenceStatus={"online"} />
  );

  const sharedProps = {
    children,
    sidebar,
    members,
    servers,
    controlPanel,
  };

  return (
    <>
      <div className="hidden w-full md:block">
        <DesktopLayout {...sharedProps} />
      </div>

      <div className="block w-full md:hidden">
        <MobileLayout {...sharedProps} />
      </div>
    </>
  );
}

export default function ChannelsLayout(props: Props) {
  return <Layout {...props} />;
}
