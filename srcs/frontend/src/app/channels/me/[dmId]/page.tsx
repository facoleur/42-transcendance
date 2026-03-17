"use client";

import { Chat } from "@/components/chat/chat";
import useDmList from "@/hooks/dms/use-dms";
import { useDirectMessages } from "@/hooks/messages/use-direct-messages";
import { useParams } from "next/navigation";

export default function Page() {
  const params = useParams();

  const channelId = params.dmId as string;

  const { data: dms } = useDmList();
  const dm = dms?.find((d) => d.id === channelId);

  return (
    <div className="flex w-full flex-1">
      <div className="flex w-full flex-1">
        <Chat
          channelName={"dm with " + dm?.recipientUsername}
          roomId={channelId}
          useMessages={useDirectMessages}
        />
      </div>
    </div>
  );
}
