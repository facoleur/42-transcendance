import { Body, Label } from "@/components/ui/typography";
import { ServerWithCount } from "@/types/server";
import { useTranslations } from "next-intl";
import Image from "next/image";

type ServerCardProps = {
  server: ServerWithCount;
  joinServer: () => void;
};

const ServerCard = ({ server, joinServer }: ServerCardProps) => {
  const t = useTranslations("server");

  return (
    <div
      className="bg-base-200 hover:bg-base-300 cursor-pointer space-y-1 p-2"
      onClick={joinServer}
    >
      <div className="items-top flex justify-between">
        <Image
          src={server.logoUrl || ""}
          alt={server.serverName}
          width={32}
          height={32}
          className="h-8 w-8"
        />
      </div>
      <div className="space-y-1">
        <div>
          <Label.Lg className="font-medium">{server.serverName}</Label.Lg>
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
