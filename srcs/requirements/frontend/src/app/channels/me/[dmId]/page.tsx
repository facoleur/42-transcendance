"use client";

import { Chat } from "@/components/chat/chat";
import { useDirectMessages } from "@/hooks/messages/use-direct-messages";
import { useParams } from "next/navigation";

export default function Page() {
  const params = useParams();

  const dmId = params.dmId as string;

  return (
    <div className="flex w-full flex-1">
      <div className="flex w-full flex-1">
        <Chat
          channelName={"dm with " + dmId}
          roomId={dmId}
          useMessages={useDirectMessages}
        />
      </div>
    </div>
  );
}
