"use client";

import { MeSidebar } from "@/components/me-sidebar";
import useDmList from "@/hooks/dms/use-dms-list";

export default function MeSidebarSlot() {
  const { data: dms = [] } = useDmList();

  return <MeSidebar directMessages={dms} />;
}
