"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

type MessageComposerProps = {
  channelName: string;
  onSend: (text: string) => void;
};

export const MessageComposer = ({
  channelName,
  onSend,
}: MessageComposerProps) => {
  const t = useTranslations("chat");
  const inputRef = useRef<HTMLInputElement>(null);

  const [message, setMessage] = useState<string>("");

  const handleSend = () => {
    if (message.trim()) {
      onSend(message);
      setMessage(""); // Clear input after sending
    }
  };

  return (
    <div
      className="flex w-full items-center justify-between gap-2 border"
      onClick={() => inputRef.current?.focus()}
    >
      <Input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={t("messagePlaceholder", { channelName })}
        className="h-full w-full pl-2"
      />
      <Button onClick={handleSend}>{t("sendMessage")}</Button>
    </div>
  );
};
