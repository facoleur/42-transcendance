"use client";

import { MeSidebar } from "@/components/me-sidebar";
import useDms from "@/hooks/dms/use-dms";

export default function MeSidebarSlot() {
  const { data: dms = [] } = useDms();

  return <MeSidebar directMessages={dms} />;
}
