import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/typography";
import { getStatusBadgeStyle } from "@/lib/styling";
import { getusernameInitials } from "@/lib/utils";
import { DirectMessage } from "@/types/dm";
import { useTranslations } from "next-intl";
import Link from "next/link";

type DmListItemProps = {
  dm: DirectMessage;
};

const DmListItem = ({ dm }: DmListItemProps) => {
  return (
    <Link href={`/channels/me/${dm.id}`} className="flex items-center gap-2">
      <Avatar size="sm">
        <AvatarImage
          src={dm.recipientAvatarUrl}
          alt={dm.recipientDisplayName}
        />
        <AvatarFallback>
          {getusernameInitials(dm.recipientDisplayName)}
        </AvatarFallback>
        <AvatarBadge className={getStatusBadgeStyle(dm.recipientStatus)} />
      </Avatar>

      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <Label.Sm className="truncate">{dm.recipientDisplayName}</Label.Sm>
          {dm.unreadCount && dm.unreadCount > 0 && (
            <Badge>{dm.unreadCount}</Badge>
          )}
        </div>
        {dm.lastMessagePreview && <Label.Xs>{dm.lastMessagePreview}</Label.Xs>}
      </div>
    </Link>
  );
};

type DmsListProps = {
  dms: DirectMessage[];
};

const DmsList = ({ dms }: DmsListProps) => {
  const t = useTranslations("me");

  return (
    <div className="flex flex-col gap-1">
      <Label.Xs>{t("directMessages")}</Label.Xs>

      {dms.map((dm) => (
        <DmListItem key={dm.id} dm={dm} />
      ))}
    </div>
  );
};

export { DmsList };
