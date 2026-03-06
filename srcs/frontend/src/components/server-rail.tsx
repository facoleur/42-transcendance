import { CreateServerDialog } from "@/components/create-server-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getInitials } from "@/lib/utils";
import { BaseServer } from "@/types/server";
import { IconArrowRight, IconPlus, IconUser } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import Link from "next/link";

export const ServerRail = ({ servers }: { servers: BaseServer[] }) => {
  const t = useTranslations("server");

  return (
    <div className="bg-base-100 flex h-full flex-col p-1">
      <div className="flex-1 overflow-y-auto">
        <div className="text-base-800 flex flex-col gap-0.5">
          <Link href={`/channels/me`}>
            <RailItem tooltipContent={t("me")}>
              <div>
                <IconUser size={20} />
              </div>
            </RailItem>
          </Link>
          {servers.map((server) => (
            <Link href={`/channels/${server.id}`} key={server.id}>
              <RailItem key={server.id} tooltipContent={server.serverName}>
                <Avatar>
                  <AvatarImage
                    className="rounded-none"
                    src={server.logoUrl}
                    alt={server.serverName}
                  />
                  <AvatarFallback className="border-none bg-transparent">
                    {getInitials(server.serverName)}
                  </AvatarFallback>
                </Avatar>
              </RailItem>
            </Link>
          ))}
          <Link href={`/discover`}>
            <RailItem tooltipContent={t("joinServer")}>
              <div>
                <IconArrowRight size={20} />
              </div>
            </RailItem>
          </Link>
          <CreateServerDialog>
            <RailItem tooltipContent={t("createServer")}>
              <div>
                <IconPlus size={20} />
              </div>
            </RailItem>
          </CreateServerDialog>
        </div>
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
        className="bg-base-200 hover:bg-base-300/75 flex h-8 w-8 items-center justify-center"
        asChild
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="right">{tooltipContent}</TooltipContent>
    </Tooltip>
  );
};
