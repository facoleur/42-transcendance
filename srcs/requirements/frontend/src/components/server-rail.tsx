import { CreateServerDialog } from "@/components/create-server-dialog";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BaseServer } from "@/types/server";
import { IconArrowRight, IconPlus, IconUser } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import Link from "next/link";

export const ServerRail = ({ servers }: { servers: BaseServer[] }) => {
  const t = useTranslations("server");

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        <Link href={`/channels/me`}>
          <RailItem tooltipContent={t("me")}>
            <IconUser />
          </RailItem>
        </Link>

        <div className="flex flex-col gap-1">
          {servers.map((server) => (
            <Link href={`/channels/${server.id}`} key={server.id}>
              <RailItem
                key={server.id}
                tooltipContent={server.serverName}
              >
                <Avatar>
                  <AvatarImage
                    className="rounded-none"
                    src={server.logoUrl}
                    alt={server.serverName}
                  />
                </Avatar>
              </RailItem>
            </Link>
          ))}
        </div>
        <Link href={`/discover`}>
          <RailItem tooltipContent={t("joinServer")}>
            <IconArrowRight />
          </RailItem>
        </Link>

        <CreateServerDialog>
          <RailItem tooltipContent={t("createServer")}>
            <IconPlus />
          </RailItem>
        </CreateServerDialog>
      </div>
    </div>
  );
};

const RailItem = ({
  children,
  tooltipContent,
}: {
  children: React.ReactNode;
  tooltipContent: string;
}) => {
  return (
    <Tooltip>
      <TooltipTrigger
        className="hover:bg-muted flex h-8 w-8 items-center justify-center"
        asChild
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="right">{tooltipContent}</TooltipContent>
    </Tooltip>
  );
};
