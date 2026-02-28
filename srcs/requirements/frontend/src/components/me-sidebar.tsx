"use client";

import { DmsList } from "@/components/dms-list";
import { Label } from "@/components/ui/typography";
import { DirectMessage } from "@/types/dm";
import { IconHandLoveYou, IconMessage, IconUsers } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { NewDmDialog } from "./new-dm-dialog";

type MeSidebarProps = {
  directMessages: DirectMessage[];
};

export const MeSidebar = ({ directMessages }: MeSidebarProps) => {
  const t = useTranslations("me");

  const linkItems = [
    {
      label: t("friends"),
      icon: <IconUsers size={16} />,
      href: "/channels/me",
    },
    {
      label: t("pendingRequests"),
      icon: <IconHandLoveYou size={16} />,
      href: "/channels/me/pending-requests",
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div>
          {linkItems.map((item) => (
            <Link
              href={item.href}
              key={item.href}
              className="flex items-center gap-2"
            >
              {item.icon}
              <Label.Sm>{item.label}</Label.Sm>
            </Link>
          ))}
          <NewDmDialog>
            <button className="flex items-center gap-2">
              <IconMessage size={16} />
              <Label.Sm>{t("newDm")}</Label.Sm>
            </button>
          </NewDmDialog>
        </div>
      </div>
      <DmsList dms={directMessages} />
    </div>
  );
};
