import { ServerSettingsDialog } from "@/components/server-settings-dialog";
import { TextChannelItem } from "@/components/text-channel-list";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/ui/sidebar";
import { VoiceChannelItem } from "@/components/voice-channel-list";
import { ServerWithChannels } from "@/types/server";
import { IconSettings } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

type ServerSidebarProps = {
  server: ServerWithChannels;
};

export const ServerSidebar = ({ server }: ServerSidebarProps) => {
  const t = useTranslations("server");

  return (
    <div className="flex flex-col gap-4">
      <Sidebar.Header
        title={server.name}
        actions={
          <ServerSettingsDialog server={server}>
            <Button variant="ghost" size="icon-sm" tooltip={t("serverSettings")}>
              <IconSettings size={20} />
            </Button>
          </ServerSettingsDialog>
        }
      />
      <Sidebar.Section title={t("voiceChannels")}>
        {server.voiceChannels.map((channel) => (
          <VoiceChannelItem key={channel.id} channel={channel} />
        ))}
      </Sidebar.Section>
      <Sidebar.Section title={t("textChannels")}>
        {server.textChannels.map((channel) => (
          <TextChannelItem key={channel.id} channel={channel} />
        ))}
      </Sidebar.Section>
    </div>
  );
};
