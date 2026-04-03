"use client";

import { DesktopLayout } from "@/components/desktop-layout";
import { MobileLayout } from "@/components/mobile-layout";
import { UserControlPanel } from "@/components/user-control-panel";
import { useFriendsRealtime } from "@/hooks/friends/use-friends-realtime";
import { useServersRealtime } from "@/hooks/servers/use-servers-realtime";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import { usePresence } from "@/hooks/use-presence";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useEffect, useState } from "react";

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

  const { data: servers } = useUserServers();

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (isLoading) return <div>Loading...</div>;
  if (!user) return <div>should redirect...</div>;

  const controlPanel = (
    <UserControlPanel user={user} presenceStatus={"online"} />
  );

  const sharedProps = {
    children,
    sidebar,
    members,
    servers: servers ?? [],
    controlPanel,
  };

  if (isMobile) {
    return <MobileLayout {...sharedProps} />;
  }

  return <DesktopLayout {...sharedProps} />;
}

export default function ChannelsLayout(props: Props) {
  return <Layout {...props} />;
}
