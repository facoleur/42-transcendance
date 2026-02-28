import { TextChannelsList } from "@/components/text-channel-list";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Label } from "@/components/ui/typography";
import { VoiceChannelsList } from "@/components/voice-channel-list";
import { ServerWithChannels } from "@/types/server";
import { IconChevronRight, IconSettings } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

type ServerHeaderProps = {
  serverName: string;
  settingsTooltip: string;
};

const ServerHeader = ({ serverName, settingsTooltip }: ServerHeaderProps) => (
  <div className="flex items-center justify-between gap-2">
    <Label.Md>{serverName}</Label.Md>
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon-sm" tooltip={settingsTooltip}>
        <IconSettings size={20} />
      </Button>
    </div>
  </div>
);

type ChannelSectionProps = {
  title: string;
  children: React.ReactNode;
};

const ChannelSection = ({ title, children }: ChannelSectionProps) => (
  <div>
    <Collapsible defaultOpen={true}>
      <CollapsibleTrigger className="group/collapsible w-full">
        <div className="flex items-center justify-between gap-2">
          <Label.Sm>{title}</Label.Sm>
          <IconChevronRight
            size={12}
            className="transition-transform duration-100 group-data-[state=open]/collapsible:rotate-90"
          />
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  </div>
);

type ServerSidebarProps = {
  server: ServerWithChannels;
};

export const ServerSidebar = ({ server }: ServerSidebarProps) => {
  const t = useTranslations("server");

  return (
    <div className="flex flex-col gap-4">
      <ServerHeader
        serverName={server.serverName}
        settingsTooltip={t("serverSettings")}
      />
      <ChannelSection title={t("voiceChannels")}>
        <VoiceChannelsList channels={server.voiceChannels} />
      </ChannelSection>
      <ChannelSection title={t("textChannels")}>
        <TextChannelsList channels={server.textChannels} />
      </ChannelSection>
    </div>
  );
};
