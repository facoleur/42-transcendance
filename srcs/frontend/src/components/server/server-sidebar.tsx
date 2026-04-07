import {
  TextChannelItem,
  VoiceChannelItem,
} from "@/components/channel/channel-item";
import { CreateChannelDialog } from "@/components/channel/create-channel-dialog";
import { LeaveServerDialog } from "@/components/server/leave-server-dialog";
import { ServerSettingsDialog } from "@/components/server/server-settings-dialog";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/ui/sidebar";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { ServerWithChannels } from "@/types/server";
import { IconDoorExit, IconPlus, IconSettings } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

type ServerSidebarProps = {
  server: ServerWithChannels;
};

export const ServerSidebar = ({ server }: ServerSidebarProps) => {
  const t = useTranslations("server");
  const isAdmin = useIsAdmin(server.id);

  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-4">
      <Sidebar.Header
        title={server.name}
        actions={
          <div className="flex items-center">
            {isAdmin && (
              <ServerSettingsDialog server={server}>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  tooltip={t("serverSettings")}
                >
                  <IconSettings size={20} />
                </Button>
              </ServerSettingsDialog>
            )}
            <LeaveServerDialog serverId={server.id} serverName={server.name}>
              <Button variant="ghost" size="icon-sm" tooltip={t("leaveServer")}>
                <IconDoorExit size={20} />
              </Button>
            </LeaveServerDialog>
          </div>
        }
      />
      <Sidebar.Section
        title={t("voiceChannels")}
        actions={
          isAdmin && (
            <CreateChannelDialog serverId={server.id} defaultType="voice">
              <Button
                variant="ghost"
                size="icon-xs"
                tooltip={t("createVoiceChannel")}
              >
                <IconPlus size={20} />
              </Button>
            </CreateChannelDialog>
          )
        }
      >
        {server.voiceChannels.map((channel) => (
          <VoiceChannelItem
            key={channel.id}
            channel={channel}
            isAdmin={isAdmin}
          />
        ))}
      </Sidebar.Section>

      <Sidebar.Section
        title={t("textChannels")}
        actions={
          isAdmin && (
            <CreateChannelDialog serverId={server.id} defaultType="text">
              <Button
                variant="ghost"
                size="icon-xs"
                tooltip={t("createTextChannel")}
              >
                <IconPlus size={20} />
              </Button>
            </CreateChannelDialog>
          )
        }
      >
        {server.textChannels.map((channel) => (
          <TextChannelItem
            key={channel.id}
            channel={channel}
            isAdmin={isAdmin}
            isActive={pathname.endsWith(channel.id)}
          />
        ))}
      </Sidebar.Section>
    </div>
  );
};
