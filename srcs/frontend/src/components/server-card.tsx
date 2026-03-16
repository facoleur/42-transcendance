import { Button } from "@/components/ui/button";
import { Body, Label } from "@/components/ui/typography";
import { ServerWithCount } from "@/types/server";
import { useTranslations } from "next-intl";
import Image from "next/image";

type ServerCardProps = {
  server: ServerWithCount;
  isJoined: boolean;
  joinServer: (serverId: string) => void;
};

const ServerCard = ({ server, isJoined, joinServer }: ServerCardProps) => {
  const t = useTranslations("server");

  return (
    <div className="bg-base-200 space-y-1 p-2">
      <div className="items-top flex justify-between">
        <Image
          src={server.logoUrl || ""}
          alt={server.name}
          width={32}
          height={32}
          className="h-8 w-8"
        />
        <Button
          size="xs"
          onClick={() => joinServer(server.id)}
          disabled={isJoined}
        >
          {isJoined ? t("alreadyJoined") : t("joinServer")}
        </Button>
      </div>
      <div className="space-y-1">
        <div>
          <Label.Lg className="font-medium">{server.name}</Label.Lg>
        </div>
        <div>
          <Body.Sm className="text-base-700">{server.description}</Body.Sm>
        </div>
        <div className="text-base-700 mt-3 flex flex-row gap-2">
          <span className="flex items-center gap-1">
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
            <Label.Sm>
              {t("onlineCount", { count: server.onlineCount })}
            </Label.Sm>
          </span>
          <span className="flex items-center gap-1">
            <div className="bg-base-400 h-2 w-2 rounded-full" />
            <Label.Sm>
              {t("membersCount", { count: server.membersCount })}
            </Label.Sm>
          </span>
        </div>
      </div>
    </div>
  );
};

export { ServerCard };
