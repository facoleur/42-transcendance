"use client";

import { DmsList } from "@/components/dms-list";
import { Sidebar } from "@/components/ui/sidebar";
import { Label } from "@/components/ui/typography";
import useDmList from "@/hooks/dms/use-dms-list";
import {
  IconHandLoveYou,
  IconMessage,
  IconUsers,
  IconUserScan,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { NewDmDialog } from "./new-dm-dialog";

export const MeSidebar = () => {
  const { data: directMessages = [] } = useDmList();

  console.log({ directMessages });

  const t = useTranslations("me");

  const linkItems = [
    {
      label: t("profile"),
      icon: <IconUserScan size={16} />,
      href: "/channels/me/profile",
    },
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
        {linkItems.map((item) => (
          <Link
            href={item.href}
            className="hover:bg-base-200 text-base-600 hover:text-base-900 flex h-8 items-center gap-2 px-2 py-1.5 duration-75 hover:duration-0"
            key={item.href}
          >
            {item.icon}
            <Label.Sm>{item.label}</Label.Sm>
          </Link>
        ))}
        <NewDmDialog>
          <div className="hover:bg-base-200 text-base-600 hover:text-base-900 flex h-8 items-center gap-2 px-2 py-1.5 duration-75 hover:duration-0">
            <IconMessage size={16} />
            <Label.Sm>{t("newDm")}</Label.Sm>
          </div>
        </NewDmDialog>
      </div>

      <Sidebar.Section title={t("directMessages")}>
        <DmsList dms={directMessages} />
      </Sidebar.Section>
    </div>
  );
};
