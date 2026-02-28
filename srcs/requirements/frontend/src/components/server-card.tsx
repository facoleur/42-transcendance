import { Button } from "@/components/ui/button";
import { BodyXs, LabelMd, LabelSm } from "@/components/ui/typography";
import { ServerWithCount } from "@/types/server";
import { useTranslations } from "next-intl";
import Image from "next/image";

type ServerCardProps = {
  server: ServerWithCount;
};

const ServerCard = ({ server }: ServerCardProps) => {
  const t = useTranslations("server");

  return (
    <div className="bg-muted space-y-1 p-2">
      <div className="items-top flex justify-between">
        <Image
          src={server.logoUrl || ""}
          alt={server.serverName}
          width={32}
          height={32}
          className="h-8 w-8"
        />
        <Button size={"xs"}>{t("joinServer")}</Button>
      </div>
      <div className="space-y-1">
        <div>
          <LabelMd className="font-medium">{server.serverName}</LabelMd>
        </div>
        <div>
          <BodyXs>{server.description}</BodyXs>
        </div>
        <div className="mt-4 space-x-4">
          <LabelSm>{t("onlineCount", { count: server.onlineCount })}</LabelSm>
          <LabelSm>{t("membersCount", { count: server.membersCount })}</LabelSm>
        </div>
      </div>
    </div>
  );
};

export { ServerCard };
