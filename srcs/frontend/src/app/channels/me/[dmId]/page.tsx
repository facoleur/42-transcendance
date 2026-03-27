"use client";

import { Chat } from "@/components/chat/chat";
import useDmList from "@/hooks/dms/use-dms-list";
import { notFound, useParams } from "next/navigation";

export default function Page() {
  const params = useParams();
  const channelId = params.dmId as string;

  const { data: dms, isLoading } = useDmList();

  const dm = dms?.find((d) => d.id === channelId);

  if (isLoading) return null;

  if (!dm) notFound();

  return <Chat channelName={dm.name} channelId={channelId} channelType="dm" />;
}
