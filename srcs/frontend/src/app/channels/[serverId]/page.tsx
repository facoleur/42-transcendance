"use client";

import useServerChannels from "@/hooks/servers/use-server-channels";
import { redirect, useParams } from "next/navigation";

export default function ServerPage() {
  const params = useParams();
  const serverId = params.serverId as string;
  const { textChannels, isLoading } = useServerChannels(serverId);

  if (isLoading) return null;

  const defaultChannel = textChannels[0];

  // if (!defaultChannel) {
  //   redirect("/");
  // }

  redirect(`/channels/${serverId}/${defaultChannel?.id ?? "def"}`);
}
