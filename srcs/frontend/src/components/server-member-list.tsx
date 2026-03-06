import { AvatarStatus } from "@/components/avatar-status";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserStatus } from "@/types/user";
import { IconDots } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

type ServerMemberListProps = {
  members: {
    username: string;
    avatarUrl: string;
    status: UserStatus;
    role: "owner" | "admin" | "member";
  }[];
};

export const ServerMemberList = ({ members }: ServerMemberListProps) => {
  const t = useTranslations("server");

  return (
    <div>
      <div className="flex flex-col gap-2">
        {members.map((member) => (
          <div key={member.username} className="flex items-center gap-2">
            <AvatarStatus {...member} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" className="ml-auto">
                  <IconDots />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>{t("viewProfile")}</DropdownMenuItem>
                <DropdownMenuItem>{t("makeAdmin")}</DropdownMenuItem>
                <DropdownMenuItem>{t("makeOwner")}</DropdownMenuItem>
                <DropdownMenuItem>{t("banMember")}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </div>
    </div>
  );
};
